import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bell, Check, Code2, Command, Copy, Star } from 'lucide-react'

const floatTransition = (delay: number) => ({
  duration: 5.5,
  repeat: Infinity,
  repeatType: 'mirror' as const,
  ease: 'easeInOut' as const,
  delay,
})

function ToggleCard() {
  const [on, setOn] = useState(true)
  return (
    <div className="hs-card hs-card-toggle">
      <span className="hs-card-label">Notifications</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Toggle notifications"
        className={`hs-toggle ${on ? 'is-on' : ''}`}
        onClick={() => setOn((v) => !v)}
      >
        <span className="hs-toggle-thumb" />
      </button>
    </div>
  )
}

function ToastCard() {
  const [visible, setVisible] = useState(true)
  return (
    <div className="hs-card hs-card-toast">
      <button type="button" className="hs-toast" onClick={() => setVisible((v) => !v)} aria-label="Toggle toast preview">
        <span className="hs-toast-icon"><Bell size={14} /></span>
        <span className="hs-toast-copy">
          <strong>Component copied</strong>
          <small>AtellixUI · just now</small>
        </span>
        <Check size={14} className="hs-toast-check" />
      </button>
      {!visible && <span className="hs-toast-hint">Click to replay</span>}
    </div>
  )
}

function TerminalCard() {
  const [typed, setTyped] = useState('')
  const command = 'npm i atellix-ui'
  useEffect(() => {
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setTyped(command.slice(0, i))
      if (i >= command.length) window.clearInterval(id)
    }, 70)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="hs-card hs-card-terminal">
      <div className="hs-terminal-bar"><i /><i /><i /><span>terminal</span></div>
      <p className="hs-terminal-line"><b>$</b> {typed}<span className="hs-caret" /></p>
    </div>
  )
}

function RatingCard() {
  const [rating, setRating] = useState(4)
  return (
    <div className="hs-card hs-card-rating">
      <div className="hs-stars" role="radiogroup" aria-label="Rating preview">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
            <Star size={15} className={n <= rating ? 'is-filled' : ''} />
          </button>
        ))}
      </div>
      <span className="hs-card-label">{rating}.0 / 5.0</span>
    </div>
  )
}

function ButtonCard() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="hs-card hs-card-button">
      <button
        type="button"
        className="hs-primary-btn"
        onClick={() => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1400)
        }}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? 'Copied' : 'Copy install'}
      </button>
      <span className="hs-card-label">Interactive</span>
    </div>
  )
}

export default function HeroShowcase() {
  const reduceMotion = useReducedMotion()
  const float = (delay: number) => (reduceMotion ? {} : { y: [0, -12, 0], transition: floatTransition(delay) })

  return (
    <div className="hero-showcase" aria-hidden="true">
      <div className="hs-glow hs-glow-a" />
      <div className="hs-glow hs-glow-b" />
      <div className="hs-grid" />

      <motion.div className="hs-float hs-pos-toggle" {...float(0)}>
        <ToggleCard />
      </motion.div>
      <motion.div className="hs-float hs-pos-toast" {...float(1.2)}>
        <ToastCard />
      </motion.div>
      <motion.div className="hs-float hs-pos-terminal" {...float(0.6)}>
        <TerminalCard />
      </motion.div>
      <motion.div className="hs-float hs-pos-rating" {...float(1.8)}>
        <RatingCard />
      </motion.div>
      <motion.div className="hs-float hs-pos-button" {...float(2.4)}>
        <ButtonCard />
      </motion.div>
      <motion.div className="hs-float hs-pos-github" {...float(1.5)}>
        <span className="hs-icon-chip"><Code2 size={16} /></span>
      </motion.div>
      <motion.div className="hs-float hs-pos-command" {...float(0.9)}>
        <span className="hs-icon-chip"><Command size={16} /></span>
      </motion.div>
    </div>
  )
}
