import { useState } from 'react'

const steps = [
  { title: 'Kickoff', detail: 'Align on goals, users, and the first release scope.', date: 'Mon', state: 'done' },
  { title: 'Design tokens', detail: 'Lock color, spacing, and motion primitives.', date: 'Wed', state: 'done' },
  { title: 'Component build', detail: 'Ship the core primitives with docs and demos.', date: 'Next week', state: 'active' },
  { title: 'Launch review', detail: 'Accessibility pass and performance audit.', date: 'Later', state: 'todo' },
]

export default function TimelinePreview() {
  const [selected, setSelected] = useState(2)

  return (
    <div className="demo-stack">
      <ol className="demo-list" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
        {steps.map((step, index) => (
          <li key={step.title}>
            <button
              type="button"
              onClick={() => setSelected(index)}
              aria-pressed={selected === index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                padding: '10px 12px',
                border: '1px solid var(--line, #e7e5e4)',
                borderRadius: 12,
                background: selected === index ? 'var(--accent-soft, #fff1e6)' : 'var(--panel, #fff)',
                cursor: 'pointer',
                textAlign: 'left',
                font: 'inherit',
                color: 'inherit',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 10, height: 10, borderRadius: '50%', flex: '0 0 auto',
                  background: step.state === 'done' ? '#16a34a' : step.state === 'active' ? 'var(--accent, #ea580c)' : 'var(--line, #d6d3d1)',
                }}
              />
              <span style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>{step.title}</strong>
                <small style={{ color: 'var(--muted, #78716c)' }}>{step.detail}</small>
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted, #78716c)' }}>{step.date}</span>
            </button>
          </li>
        ))}
      </ol>
      <span className="demo-hint" aria-live="polite">Step {selected + 1} of {steps.length} · {steps[selected].title}.</span>
    </div>
  )
}
