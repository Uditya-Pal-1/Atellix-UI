import { ArrowUpRight, BookOpen, Copy, Layers, Palette, Sparkles } from 'lucide-react'
import { components, previewFiles, componentProps } from '../data/componentCatalog'
import BackHomeLink from './BackHomeLink'

interface DocsPageProps {
  onNavigate: (path: string) => void
  onOpenComponent: (id: string) => void
}

const categories = [...new Set(components.map((item) => item.category))]

const DOC_SECTIONS = [
  { id: 'getting-started', label: 'Getting started' },
  { id: 'usage', label: 'Using a component' },
  { id: 'theming', label: 'Theming' },
  { id: 'categories', label: 'Categories' },
  { id: 'reference', label: 'Component reference' },
  { id: 'accessibility', label: 'Accessibility' },
]

const steps = [
  {
    title: 'Browse the library',
    body: 'Open the component gallery and filter by category. Every preview is interactive — try the states before you copy anything.',
  },
  {
    title: 'Copy the source',
    body: 'Each component page shows its React TSX source. Copy it into your project and keep the shared demo styles it relies on.',
  },
  {
    title: 'Adapt the tokens',
    body: 'Components read from CSS custom properties. Point --accent, --bg, and --text at your own palette in the theme studio.',
  },
  {
    title: 'Ship with confidence',
    body: 'Previews follow accessible patterns: keyboard support, focus states, aria semantics, and reduced-motion fallbacks.',
  },
]

const snippets = {
  install: 'npm i atellix-ui',
  usage: `import TaskList from './components/ui/TaskListPreview'

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <TaskList />
    </main>
  )
}`,
  tokens: `:root {
  --accent: #ea580c;
  --accent-strong: #c2410c;
  --bg: #fbf9f6;
  --surface: #fffefa;
  --text: #1c1917;
  --muted: #6f6a62;
}`,
}

export default function DocsPage({ onNavigate, onOpenComponent }: DocsPageProps) {
  return (
    <section className="section-block docs-page">
      <div className="wrap">
        <BackHomeLink onClick={(event) => { event.preventDefault(); onNavigate('/') }} />
        <span className="eyebrow"><BookOpen size={13} aria-hidden="true" /> DOCUMENTATION</span>
        <h1>How to use AtellixUI in your project.</h1>
        <p className="lead">
          AtellixUI is a copy-paste component system: browse, preview, copy the React source, and adapt it with your own design tokens. This guide walks through the whole flow.
        </p>

        <div className="docs-layout">
          <nav className="docs-toc" aria-label="Documentation sections">
            {DOC_SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{s.label}</a>
            ))}
          </nav>

          <div className="docs-content">
            <section id="getting-started" className="docs-section">
              <span className="docs-step-index">01</span>
              <div>
                <h2>Getting started</h2>
                <p>The library is a set of interactive React + TypeScript previews. There is no package to install yet — you copy the source you need and own it.</p>
                <ol className="docs-steps">
                  {steps.map((step, i) => (
                    <li key={step.title}>
                      <span className="docs-step-num">{i + 1}</span>
                      <div><strong>{step.title}</strong><p>{step.body}</p></div>
                    </li>
                  ))}
                </ol>
                <div className="docs-code">
                  <div className="docs-code-bar"><span /><span /><span /><em>terminal</em></div>
                  <pre><code>{snippets.install}</code></pre>
                </div>
              </div>
            </section>

            <section id="usage" className="docs-section">
              <span className="docs-step-index">02</span>
              <div>
                <h2>Using a component</h2>
                <p>Open any component in the <button type="button" className="docs-inline-link" onClick={() => onNavigate('/components')}>library</button>, copy its TSX from the source panel, and drop it into your project. Previews rely on the shared <code>demo-*</code> classes in <code>App.css</code> — copy those rules alongside the component, or restyle freely since the source is yours.</p>
                <div className="docs-code">
                  <div className="docs-code-bar"><span /><span /><span /><em>page.tsx</em></div>
                  <pre><code>{snippets.usage}</code></pre>
                </div>
                <p className="docs-note">Tip: use the playground's live editor mode to experiment with a component before copying it.</p>
              </div>
            </section>

            <section id="theming" className="docs-section">
              <span className="docs-step-index">03</span>
              <div>
                <h2>Theming with tokens</h2>
                <p>Every surface reads from CSS custom properties, so re-skinning the whole library is a matter of overriding a handful of tokens. Tune them live in the <button type="button" className="docs-inline-link" onClick={() => onNavigate('/themes')}>theme studio</button> or copy the set below into your own stylesheet.</p>
                <div className="docs-code">
                  <div className="docs-code-bar"><span /><span /><span /><em>tokens.css</em></div>
                  <pre><code>{snippets.tokens}</code></pre>
                </div>
                <div className="docs-token-grid">
                  {[
                    ['--accent', 'Primary action color'],
                    ['--accent-strong', 'Hover / pressed state'],
                    ['--bg / --surface', 'Page and card backgrounds'],
                    ['--text / --muted', 'Body and secondary text'],
                    ['--line', 'Borders and dividers'],
                    ['--accent-soft', 'Tinted fills and hover states'],
                  ].map(([token, desc]) => (
                    <div className="docs-token" key={token}><code>{token}</code><span>{desc}</span></div>
                  ))}
                </div>
              </div>
            </section>

            <section id="categories" className="docs-section">
              <span className="docs-step-index">04</span>
              <div>
                <h2>Browse by category</h2>
                <p>{components.length} components across {categories.length} categories. Jump straight into any of them.</p>
                <div className="docs-category-grid">
                  {categories.map((category) => {
                    const first = components.find((item) => item.category === category)
                    return (
                      <button type="button" className="docs-category-card" key={category} onClick={() => first && onOpenComponent(first.id)}>
                        <Layers size={15} aria-hidden="true" />
                        <span><strong>{category}</strong><small>{components.filter((item) => item.category === category).length} components</small></span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            <section id="reference" className="docs-section">
              <span className="docs-step-index">05</span>
              <div>
                <h2>Component reference</h2>
                <p>Every component, its import path, and a minimal usage snippet. All {components.length} entries below copy-paste directly into a React + TypeScript project.</p>
                <div className="docs-reference-grid">
                  {components.map((component) => {
                    const file = previewFiles[component.id as keyof typeof previewFiles]
                    const name = file.replace('.tsx', '')
                    return (
                      <article className="docs-reference-card" key={component.id}>
                        <header>
                          <div>
                            <strong>{component.name}</strong>
                            <small>{component.category}</small>
                          </div>
                          <button type="button" className="docs-inline-link" onClick={() => onOpenComponent(component.id)}>Preview ↗</button>
                        </header>
                        <p>{component.summary}</p>
                        <pre><code>{`import ${name} from './components/ui/${file}'\n\n<${name} />`}</code></pre>
                        {componentProps[component.id] && componentProps[component.id]!.length > 0 && (
                          <div className="docs-props">
                            <strong>Props</strong>
                            <ul>
                              {componentProps[component.id]!.map((prop) => (
                                <li key={prop.name}>
                                  <code>{prop.name}</code>
                                  <span className="docs-prop-type">{prop.type}{prop.default ? ` = ${prop.default}` : ''}</span>
                                  <small>{prop.description}</small>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>
              </div>
            </section>

            <section id="accessibility" className="docs-section">
              <span className="docs-step-index">06</span>
              <div>
                <h2>Accessibility & best practices</h2>
                <ul className="docs-list">
                  <li><Sparkles size={15} aria-hidden="true" /> Previews ship with keyboard support, visible focus rings, and correct ARIA roles — keep them when you adapt the source.</li>
                  <li><Palette size={15} aria-hidden="true" /> Always check contrast with the built-in <button type="button" className="docs-inline-link" onClick={() => onOpenComponent('contrast')}>contrast checker</button> before shipping a new palette.</li>
                  <li><Copy size={15} aria-hidden="true" /> Motion is intentional and respects <code>prefers-reduced-motion</code>. Preserve that behavior in your own additions.</li>
                </ul>
              </div>
            </section>
          </div>

          <nav className="docs-toc docs-toc-right" aria-label="On this page">
            <span className="docs-toc-label">ON THIS PAGE</span>
            {DOC_SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }) }}>{s.label}</a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
