#!/usr/bin/env node
// AtellixUI CLI — registry-driven component installer.
//   npx atellix init        Scaffold components.json + note about tokens
//   npx atellix list        List registry components
//   npx atellix add <name>  Install a component into ./src/components/ui/
// Registry source: ATELLIX_API env or http://localhost:5000 (dev default).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const API = (process.env.ATELLIX_API || 'http://localhost:5000').replace(/\/$/, '')
const [, , cmd, name] = process.argv

const usage = () => console.log(`atellix — AtellixUI component CLI

Commands:
  init              Create components.json in your project root
  list              List installable components from the registry
  add <name>        Install a component into ./src/components/ui/

Environment:
  ATELLIX_API       Registry API base URL (default: http://localhost:5000)

Examples:
  atellix init
  atellix list
  atellix add data-table
`)

const toSlug = (input) =>
  input.toLowerCase().replace(/\.tsx$/, '').replace(/preview$/, '').replace(/\s+/g, '-')

const fetchJson = async (path) => {
  const res = await fetch(`${API}${path}`)
  if (!res.ok) throw new Error(`Registry request failed (${res.status})`)
  return res.json()
}

if (cmd === 'init') {
  const target = resolve(process.cwd(), 'components.json')
  if (existsSync(target)) {
    console.log('components.json already exists.')
    process.exit(0)
  }
  writeFileSync(target, JSON.stringify({
    $schema: 'https://atellixui.dev/schema/components.json',
    style: 'default',
    tailwind: { css: 'src/index.css' },
    aliases: { components: '@/components', utils: '@/lib/utils' },
    registry: `${API}/r`,
  }, null, 2) + '\n')
  console.log('Created components.json — AtellixUI reads design tokens from CSS custom properties (--accent, --panel, --line).')
  process.exit(0)
}

if (cmd === 'list') {
  try {
    const { components } = await fetchJson('/api/registry')
    for (const c of components) console.log(`${c.name.padEnd(18)} ${c.category ?? ''} — ${c.title ?? ''}`)
    console.log(`\n${components.length} components available.`)
  } catch (error) {
    console.error(`Could not reach registry at ${API}. Is the API running? (${error.message})`)
    process.exit(1)
  }
  process.exit(0)
}

if (cmd === 'add' && name) {
  const slug = toSlug(name)
  try {
    const data = await fetchJson(`/r/${slug}.json`)
    if (!data.success && !data.source && !data.fileContent) {
      console.error(data.message || `Component "${slug}" not found.`)
      process.exit(1)
    }
    const source = data.source ?? data.fileContent ?? data.code
    if (!source) {
      console.error('Registry returned no source for this component.')
      process.exit(1)
    }
    const destDir = resolve(process.cwd(), 'src/components/ui')
    mkdirSync(destDir, { recursive: true })
    const fileName = data.previewFile ?? `${slug}.tsx`
    writeFileSync(join(destDir, fileName), source)
    console.log(`Installed ${fileName} → src/components/ui/`)
    console.log(`Tokens used: ${(data.tokens ?? []).join(', ') || 'site CSS variables'}`)
    console.log('Note: components expect AtellixUI design tokens (--accent, --panel, --line) in your CSS.')
  } catch (error) {
    console.error(`Install failed: ${error.message}`)
    process.exit(1)
  }
  process.exit(0)
}

usage()
process.exit(cmd ? 1 : 0)
