import BackHomeLink from './BackHomeLink'

const ENTRIES = [
  { version: '0.9.0', date: 'November 2026', title: 'Accounts, commerce & admin console', items: [
    'Full authentication — register, sign in, session cookies, profile editing',
    'Licenses & orders — purchase flow, license keys, receipts, transaction history',
    'Admin console — users, components CRUD, review moderation, inquiries, analytics, audit logs',
    'Saved-for-later wishlist persisted per user',
    '97-component registry with CLI install support',
  ]},
  { version: '0.8.0', date: 'October 2026', title: 'Component ecosystem expansion', items: [
    'Keyboard demo, typing test, analog clock, interactive image',
    'Split-flap & text-flipping boards, loaders, scratch card, star rating, badges',
    'Navbar variants, customizable card, payment page, CTA & feature sections',
    'Per-component prop documentation in Docs',
  ]},
  { version: '0.7.0', date: 'September 2026', title: 'Design system & theming', items: [
    'Light/dark themes with shared design tokens',
    'Theme studio, accent controls, design-system page',
    'Component gallery with live previews and source viewer',
    'Playground with live code editing',
  ]},
  { version: '0.6.0', date: 'August 2026', title: 'Foundation', items: [
    'Initial component catalog — forms, data, navigation, feedback',
    'Docs, contact, and about pages',
    'MERN backend scaffold — reviews, contact, registry API',
  ]},
]

export default function ChangelogPage() {
  return (
    <section className="section-block">
      <div className="wrap" style={{ maxWidth: 720 }}>
        <BackHomeLink />
        <span className="eyebrow">CHANGELOG</span>
        <h1>What shipped, and when.</h1>
        <p className="lead">A running record of AtellixUI releases. Versions are dated by release; the library is in active development.</p>
        {ENTRIES.map((e) => (
          <div key={e.version} style={{ marginTop: 36, paddingTop: 24, borderTop: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <code style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent)' }}>{e.version}</code>
              <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{e.date}</span>
            </div>
            <h3 style={{ margin: '6px 0 10px' }}>{e.title}</h3>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.8 }}>
              {e.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
