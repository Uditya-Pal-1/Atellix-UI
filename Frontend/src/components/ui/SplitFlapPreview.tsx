import { useEffect, useRef, useState } from 'react'

const SF_FLIP_CSS = `
@keyframes sf-flip {
  0% { transform: perspective(300px) rotateX(-70deg); filter: brightness(1.6); }
  100% { transform: perspective(300px) rotateX(0deg); filter: brightness(1); }
}
`

const MESSAGES = [
  'ATELLIX UI',
  'BUILD WITH INTENTION',
  '73 COMPONENTS',
  'TWO THEMES',
  'DESIGN TOKENS',
  'COPY · PASTE · SHIP',
]
const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;!?@#-&+'

function FlapCell({ target }: { target: string }) {
  const [display, setDisplay] = useState(target)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    if (display === target) return
    timer.current = window.setInterval(() => {
      setDisplay((current) => {
        if (current === target) {
          if (timer.current) clearInterval(timer.current)
          return current
        }
        return CHARSET[Math.floor(Math.random() * CHARSET.length)]
      })
    }, 55)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [target, display])

  const isSpace = target === ' '
  return (
    <span
      className="sf-cell"
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: isSpace ? 14 : 26, height: 40, margin: '0 2px',
        background: isSpace ? 'transparent' : 'linear-gradient(180deg,#3f3f46 0%,#27272a 50%,#18181b 50%,#3f3f46 100%)',
        borderRadius: 5,
        boxShadow: isSpace ? 'none' : '0 2px 0 #000, 0 6px 14px -6px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.14)',
        color: '#fafafa', fontFamily: 'ui-monospace, monospace', fontSize: 22, fontWeight: 800,
        transform: 'perspective(300px)',
        animation: 'sf-flip 0.12s ease-in',
      }}
      aria-hidden="true"
    >
      {isSpace ? '' : display}
    </span>
  )
}

export default function SplitFlapPreview() {
  const [messageIndex, setMessageIndex] = useState(0)
  const message = MESSAGES[messageIndex]
  const padded = message.padEnd(Math.max(...MESSAGES.map((m) => m.length)), ' ')

  useEffect(() => {
    const id = setInterval(() => setMessageIndex((i) => (i + 1) % MESSAGES.length), 3600)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="demo-stack" style={{ alignItems: 'center' }}>
      <style>{SF_FLIP_CSS}</style>
      <div
        role="img"
        aria-label={`Split-flap display showing: ${message}`}
        style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4,
          padding: '22px 26px', borderRadius: 18,
          background: 'linear-gradient(180deg,#1c1917,#0c0a09)',
          boxShadow: '0 24px 60px -20px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)',
          maxWidth: 520,
        }}
      >
        {padded.split('').map((char, i) => (
          <FlapCell key={`${messageIndex}-${i}`} target={char} />
        ))}
      </div>
      <span className="demo-hint">Split-flap board · cycles messages every 3.6s</span>
    </div>
  )
}
