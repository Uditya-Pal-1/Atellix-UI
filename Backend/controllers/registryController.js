import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { Order } from '../models/Order.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Path to frontend components
const UI_DIR = path.resolve(__dirname, '../../Frontend/src/components/ui')

// Component Registry metadata based on PRD v2.1
const COMPONENT_REGISTRY = {
  button: {
    name: 'button',
    tier: 1,
    title: 'Button',
    category: 'Foundation',
    dependencies: ['clsx', 'tailwind-merge'],
    tokens: ['--accent', '--accent-strong', '--radius'],
    description: 'Polished button primitive with variants, hover glows, and responsive states.',
    previewFile: 'CoreUIKitPreview.tsx',
  },
  'glow-card': {
    name: 'glow-card',
    tier: 2,
    title: 'Glow Card',
    category: 'Visual',
    dependencies: ['framer-motion', 'clsx'],
    tokens: ['--accent', '--shadow', '--panel'],
    description: 'Interactive cursor-tracking radial glow card.',
    previewFile: 'BentoLayoutPreview.tsx',
  },
  'data-table': {
    name: 'data-table',
    tier: 1,
    title: 'Sortable Data Table',
    category: 'Data',
    dependencies: ['lucide-react', 'clsx'],
    tokens: ['--panel', '--line', '--text', '--muted'],
    description: 'Accessible search, filter, and sort data table.',
    previewFile: 'DataTablePreview.tsx',
  },
  'date-range': {
    name: 'date-range',
    tier: 1,
    title: 'Date Range Picker',
    category: 'Inputs',
    dependencies: ['clsx'],
    tokens: ['--accent', '--panel', '--line'],
    description: 'Accessible date range picker with duration calculation.',
    previewFile: 'DateRangePreview.tsx',
  },
  'toast-center': {
    name: 'toast-center',
    tier: 1,
    title: 'Toast Notifications',
    category: 'Feedback',
    dependencies: ['framer-motion'],
    tokens: ['--panel', '--accent', '--shadow'],
    description: 'Accessible queuing toast system with auto-dismiss and spring reveals.',
    previewFile: 'ToastCenterPreview.tsx',
  },
  dialog: {
    name: 'dialog',
    tier: 1,
    title: 'Confirmation Dialog',
    category: 'Overlays',
    dependencies: ['framer-motion'],
    tokens: ['--panel', '--line', '--accent'],
    description: 'Accessible modal dialog with backdrop dismiss and focus trap.',
    previewFile: 'ConfirmDialogPreview.tsx',
  },
  tabs: {
    name: 'tabs',
    tier: 1,
    title: 'Accessible Tabs',
    category: 'Navigation',
    dependencies: ['framer-motion'],
    tokens: ['--accent', '--line', '--text'],
    description: 'ARIA tab navigation with animated indicator and arrow key support.',
    previewFile: 'AccessibleTabsPreview.tsx',
  },
  'theme-switch': {
    name: 'theme-switch',
    tier: 1,
    title: 'Theme Switch',
    category: 'Foundation',
    dependencies: [],
    tokens: ['--bg', '--text', '--accent'],
    description: 'Instant dark/light theme switch with spring cord animation.',
    previewFile: 'ThemeSwitchPreview.tsx',
  },
  'kanban-board': {
    name: 'kanban-board',
    tier: 1,
    title: 'Kanban Board',
    category: 'Productivity',
    dependencies: ['framer-motion'],
    tokens: ['--panel', '--line', '--accent'],
    description: 'Interactive column task workflow with fluid animations.',
    previewFile: 'KanbanBoardPreview.tsx',
  },
  pricing: {
    name: 'pricing',
    tier: 2,
    title: 'Pricing Toggle',
    category: 'Commerce',
    dependencies: ['clsx'],
    tokens: ['--accent', '--panel', '--line'],
    description: 'Interactive monthly/annual tiered pricing comparison table.',
    previewFile: 'PricingTogglePreview.tsx',
  },
}

// Merge curated registry with auto-generated entries from the site catalog
try {
  const generated = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../registry.generated.json'), 'utf-8'))
  for (const entry of generated) {
    if (!COMPONENT_REGISTRY[entry.name]) {
      COMPONENT_REGISTRY[entry.name] = {
        name: entry.name,
        tier: entry.tier,
        title: entry.title,
        category: entry.category,
        dependencies: entry.dependencies,
        tokens: entry.tokens,
        description: entry.description,
        previewFile: entry.previewFile,
      }
    }
  }
} catch { /* generated registry optional */ }

export function listComponents(req, res) {
  const items = Object.values(COMPONENT_REGISTRY)
  res.status(200).json({
    success: true,
    total: items.length,
    components: items,
  })
}

export async function getComponent(req, res, next) {
  const id = req.params.name?.toLowerCase().replace(/\.json$/, '')
  const item = COMPONENT_REGISTRY[id]

  if (!item) {
    return res.status(404).json({
      success: false,
      message: `Component "${id}" not found in AtellixUI registry.`,
    })
  }

  // Premium components require a verified license key
  if ((item.tier ?? 1) >= 2) {
    const key = String(req.query.key || req.body?.key || req.headers['x-license-key'] || '').trim().toUpperCase()
    if (!key) {
      return res.status(402).json({
        success: false,
        premium: true,
        message: `"${item.title || id}" is a premium component. Purchase a license or pass ?key=ATX-...`,
      })
    }
    const order = await Order.findOne({ 'items.licenseKey': key, paymentStatus: 'verified' }).select('items.licenseKey items.tier').lean()
    const licensed = order?.items?.some((i) => i.licenseKey === key && (i.tier === 'team' || i.tier === 'pro'))
    if (!licensed) {
      return res.status(403).json({ success: false, message: 'License key is invalid or inactive.' })
    }
  }

  // Attempt to read preview file source
  let fileContent = ''
  if (item.previewFile && fs.existsSync(path.join(UI_DIR, item.previewFile))) {
    try {
      fileContent = fs.readFileSync(path.join(UI_DIR, item.previewFile), 'utf-8')
    } catch {
      fileContent = '// Component source will be delivered by the registry package.'
    }
  }

  res.status(200).json({
    name: item.name,
    tier: item.tier,
    title: item.title,
    category: item.category,
    dependencies: item.dependencies,
    tokens: item.tokens,
    files: [
      {
        path: `ui/${item.name}.tsx`,
        content: fileContent,
      },
    ],
  })
}


import { Component } from '../models/Component.js'

export async function trackComponent(req, res, next) {
  try {
    const name = String(req.params.name || '').replace(/\.json$/, '').slice(0, 80)
    const type = req.body?.type === 'download' ? 'download' : 'view'
    const field = type === 'download' ? 'downloads' : 'views'
    const component = await Component.findOneAndUpdate(
      { componentId: name },
      { $inc: { [field]: 1 }, $setOnInsert: { name, category: 'General' } },
      { upsert: true, new: true }
    ).select('componentId views downloads')
    return res.json({ success: true, component })
  } catch (e) { return next(e) }
}
