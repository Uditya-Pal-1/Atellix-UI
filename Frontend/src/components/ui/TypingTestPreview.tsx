import { useEffect, useState } from 'react'

const PASSAGE = 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.'

export default function TypingTestPreview() {
  const [input, setInput] = useState('')
  const [timeLeft, setTimeLeft] = useState(30)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [result, setResult] = useState<{ wpm: number; correct: number } | null>(null)
  const [startedAt, setStartedAt] = useState<number | null>(null)

  useEffect(() => {
    if (!running || finished) return
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false)
          setFinished(true)
          if (startedAt) {
            const correctCount = PASSAGE.slice(0, input.length).split('').filter((c, i) => c === input[i]).length
            const elapsedMin = (Date.now() - startedAt) / 60000
            setResult({ wpm: Math.round(correctCount / 5 / Math.max(elapsedMin, 0.01)), correct: correctCount })
          }
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, finished, startedAt, input])

  const start = () => {
    if (running) return
    setInput(''); setTimeLeft(30); setFinished(false); setRunning(true); setResult(null)
    setStartedAt(Date.now())
  }

  return (
    <div className="demo-stack">
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{timeLeft}s</strong>
        <button className="demo-button demo-button-primary" type="button" onClick={start} disabled={running && !finished}>
          {finished ? 'Restart' : running ? 'Typing…' : 'Start test'}
        </button>
        {finished && result && <span className="demo-hint">{result.wpm} WPM · {result.correct} chars correct</span>}
      </div>
      <p
        style={{
          fontFamily: 'ui-monospace, monospace', fontSize: '0.95rem', lineHeight: 1.9,
          padding: 14, borderRadius: 12, border: '1px solid var(--line, #e7e5e4)',
          background: 'var(--panel, #fff)', margin: 0, userSelect: 'none',
        }}
      >
        {PASSAGE.split('').map((c, i) => {
          const typed = input[i]
          const color = i >= input.length ? 'var(--muted,#78716c)' : typed === c ? '#16a34a' : '#dc2626'
          return <span key={i} style={{ color }}>{c}</span>
        })}
      </p>
      <input
        className="demo-field"
        value={input}
        onChange={(e) => { if (!running && !finished) start(); setInput(e.target.value.slice(0, PASSAGE.length)) }}
        placeholder={running || finished ? 'Keep typing…' : 'Click start, then type the text above'}
        aria-label="Typing test input"
        disabled={finished}
      />
      <span className="demo-hint" aria-live="polite">30-second typing test · green = correct, red = fix</span>
    </div>
  )
}
