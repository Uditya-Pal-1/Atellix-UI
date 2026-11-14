import { useState } from 'react'
import { ArrowUpRight, CircleCheck, Sparkles } from 'lucide-react'

export default function BorderBeamCardPreview() {
  const [beamOn, setBeamOn] = useState(true)

  return (
    <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-br from-orange-400/70 via-orange-300/40 to-transparent p-px">
      <article className="relative overflow-hidden rounded-[15px] border border-[var(--line)] bg-[var(--panel)] p-5 text-[var(--text)] sm:p-6">
        <div className="absolute -right-14 -top-20 size-48 rounded-full bg-[var(--accent)]/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-start justify-between">
          <span className="grid size-10 place-items-center rounded-xl border border-[var(--accent)]/20 bg-[var(--accent-soft)] text-[var(--accent)]"><Sparkles size={18} aria-hidden="true" /></span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] text-emerald-600 dark:text-emerald-300"><CircleCheck size={12} aria-hidden="true" /> All systems ready</span>
        </div>
        <p className="relative mb-1 mt-7 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Workspace overview</p>
        <h3 className="relative m-0 text-xl font-semibold tracking-tight">Ship something thoughtful.</h3>
        <p className="relative mb-0 mt-2 text-sm leading-6 text-[var(--muted)]">A quiet highlight brings attention to the state that matters.</p>
        <div className="relative mt-6 flex items-center gap-3">
          <button
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            type="button"
          >
            Open workspace <ArrowUpRight size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setBeamOn(!beamOn)}
            aria-pressed={beamOn}
            className="text-xs font-medium text-[var(--muted)] underline underline-offset-2 hover:text-[var(--text)]"
          >
            {beamOn ? 'Pause beam' : 'Resume beam'}
          </button>
        </div>
      </article>
      {/* animated beam border */}
      {beamOn && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            background: 'conic-gradient(from 0deg, transparent 0%, var(--accent) 10%, transparent 22%)',
            animation: 'bb-rotate 4s linear infinite',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: 1.5,
          }}
        />
      )}
      <style>{`@keyframes bb-rotate { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
