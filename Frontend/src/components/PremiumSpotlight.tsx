import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Copy, Lock, Sparkles, X } from 'lucide-react'

const sources = import.meta.glob<string>('../components/ui/*Preview.tsx', { query: '?raw', import: 'default' })

const BeamCard = lazy(() => import('./ui/BorderBeamCardPreview'))
const Carousel = lazy(() => import('./ui/ModernCarouselPreview'))
const Dashboard = lazy(() => import('./ui/DashboardLayoutPreview'))

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}—=+*^?#'

function useScramble(text: string, active: boolean) {
  const [out, setOut] = useState(text)
  useEffect(() => {
    if (!active) return
    let frame = 0
    const total = text.length * 3 + 14
    const id = window.setInterval(() => {
      frame += 1
      setOut(text.split('').map((ch, i) => {
        if (ch === ' ') return ' '
        const settle = i * 3 + 8
        return frame > settle ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      }).join(''))
      if (frame > total) { window.clearInterval(id); setOut(text) }
    }, 34)
    return () => window.clearInterval(id)
  }, [text, active])
  return active ? out : text
}

interface PremiumItem {
  id: string
  name: string
  tag: string
  price: string
  file: string
  Preview: React.ComponentType
}

const premium: PremiumItem[] = [
  { id: 'beam', name: 'Border Beam Card', tag: 'Signature', price: '$12', file: 'BorderBeamCardPreview.tsx', Preview: BeamCard },
  { id: 'carousel', name: 'Slide Carousel', tag: 'Signature', price: '$14', file: 'ModernCarouselPreview.tsx', Preview: Carousel },
  { id: 'dashboard', name: 'Dashboard Layout', tag: 'Block', price: '$24', file: 'DashboardLayoutPreview.tsx', Preview: Dashboard },
]

export default function PremiumSpotlight() {
  const [scrambleKey, setScrambleKey] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState('')
  const openItem = premium.find((p) => p.id === openId)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenId(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (openId) dialogRef.current?.querySelector<HTMLElement>('button')?.focus()
  }, [openId])

  const copySource = async (item: PremiumItem) => {
    const load = sources[`./ui/${item.file}`]
    if (!load) return
    try {
      await navigator.clipboard.writeText(await load())
      setCopied(item.id)
      window.setTimeout(() => setCopied(''), 1600)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <section className="premium-spotlight" aria-label="Premium components">
      <div className="premium-head">
        <span className="eyebrow"><Sparkles size={13} aria-hidden="true" /> PREMIUM COMPONENTS</span>
        <h2>Signature components, unlocked.</h2>
        <p>Hand-finished pieces with richer motion and deeper states. Preview is blurred until you own it.</p>
      </div>

      <div className="premium-grid">
        {premium.map((item, i) => (
          <PremiumCard
            key={item.id}
            item={item}
            index={i}
            scrambleRun={scrambleKey}
            locked={!unlocked[item.id]}
            onOpen={() => { setScrambleKey((k) => k + 1); setOpenId(item.id) }}
          />
        ))}
      </div>

      {openItem && (
        <div className="premium-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpenId(null) }}>
          <div className="premium-modal" role="dialog" aria-modal="true" aria-label={openItem.name} ref={dialogRef}>
            <header className="premium-modal-head">
              <div>
                <span className="eyebrow">{openItem.tag} · {openItem.price}</span>
                <h3>{openItem.name}</h3>
              </div>
              <button type="button" className="premium-modal-close" aria-label="Close" onClick={() => setOpenId(null)}><X size={17} /></button>
            </header>
            <div className={`premium-modal-stage ${unlocked[openItem.id] ? '' : 'is-locked'}`}>
              <Suspense fallback={<div className="component-preview-loading">Loading…</div>}>
                <openItem.Preview />
              </Suspense>
              {!unlocked[openItem.id] && (
                <div className="premium-lock">
                  <Lock size={20} aria-hidden="true" />
                  <p>Own this component to reveal the full preview and source.</p>
                  <button type="button" className="btn" onClick={() => setUnlocked((u) => ({ ...u, [openItem.id]: true }))}>
                    Unlock for {openItem.price} <span aria-hidden="true">↗</span>
                  </button>
                  <small>Demo checkout — no payment is processed.</small>
                </div>
              )}
            </div>
            {unlocked[openItem.id] && (
              <footer className="premium-modal-foot">
                <button type="button" className="btn ghost" onClick={() => copySource(openItem)}>
                  <Copy size={14} aria-hidden="true" /> {copied === openItem.id ? 'Copied TSX' : 'Copy source'}
                </button>
                <span>You own this component — adapt it freely.</span>
              </footer>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function PremiumCard({ item, index, scrambleRun, locked, onOpen }: {
  item: PremiumItem
  index: number
  scrambleRun: number
  locked: boolean
  onOpen: () => void
}) {
  const scrambled = useScramble(item.name, scrambleRun > 0)
  return (
    <button type="button" className={`premium-card ${locked ? 'is-locked' : ''}`} onClick={onOpen} style={{ transitionDelay: `${index * 70}ms` }}>
      <span className="premium-card-top">
        <span className="premium-card-tag">{item.tag}</span>
        {locked && <Lock size={13} aria-hidden="true" />}
      </span>
      <span className="premium-card-name">{scrambled}</span>
      <span className="premium-card-foot">
        <span>{item.price}</span>
        <span className="premium-card-cta">{locked ? 'Preview & unlock' : 'Open'} <ArrowUpRight size={13} aria-hidden="true" /></span>
      </span>
    </button>
  )
}
