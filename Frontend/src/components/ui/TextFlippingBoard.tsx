import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

const ROWS = 5
const COLS = 24
const STEP_MS = 90
const SCRAMBLE_MS = 60
const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;!?@#-&+'

const TILE_COLORS = [
  'bg-orange-500', 'bg-rose-500', 'bg-violet-500',
  'bg-sky-500', 'bg-emerald-500', 'bg-amber-400',
]

const wrapText = (text: string, width: number): string[] => {
  const words = text.toUpperCase().split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > width) {
      if (line) lines.push(line)
      // hard-split very long words
      let rest = word
      while (rest.length > width) {
        lines.push(rest.slice(0, width))
        rest = rest.slice(width)
      }
      line = rest
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

interface CellProps {
  char: string
  delay: number
  colorClass: string
}

const FlapTile = ({ char, delay, colorClass }: CellProps) => {
  const [shown, setShown] = useState(char)
  const [flipping, setFlipping] = useState(false)
  const scramble = useRef<number | null>(null)

  useEffect(() => {
    if (shown === char) return
    const flipTimer = window.setTimeout(() => setFlipping(true), 0)
    let ticks = 0
    scramble.current = window.setInterval(() => {
      ticks += 1
      if (ticks > 6) {
        if (scramble.current) clearInterval(scramble.current)
        setShown(char)
        window.setTimeout(() => setFlipping(false), 120)
        return
      }
      setShown(CHARSET[Math.floor(Math.random() * CHARSET.length)])
    }, SCRAMBLE_MS)
    return () => {
      window.clearTimeout(flipTimer)
      if (scramble.current) clearInterval(scramble.current)
    }
  }, [char, shown])

  const empty = char === ' '

  return (
    <motion.div
      className={cn(
        'relative flex h-9 w-7 items-center justify-center rounded-[3px] font-mono text-sm font-bold sm:h-10 sm:w-8',
        empty
          ? 'bg-neutral-900/40'
          : cn(colorClass, 'text-white shadow-[0_2px_0_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]'),
      )}
      initial={false}
      animate={flipping ? { rotateX: [0, -80, 0] } : { rotateX: 0 }}
      transition={{ duration: 0.35, delay: delay / 1000, ease: 'easeOut' }}
      style={{ transformOrigin: 'center bottom', transformStyle: 'preserve-3d' }}
      aria-hidden="true"
    >
      {/* split line */}
      {!empty && <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/30" />}
      {shown}
    </motion.div>
  )
}

export interface TextFlippingBoardProps {
  text?: string
  rows?: string[]
  className?: string
  /** Animation speed multiplier — lower is faster. Default 1. */
  speed?: number
}

export function TextFlippingBoard({ text, rows, className, speed = 1 }: TextFlippingBoardProps) {
  const lines = useMemo(() => {
    if (rows) return rows.slice(0, ROWS).map((r) => r.toUpperCase())
    if (text) return wrapText(text, COLS).slice(0, ROWS)
    return []
  }, [text, rows])

  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), STEP_MS * speed)
    return () => clearInterval(id)
  }, [speed])

  // Deterministic scramble wave: tiles flip in a diagonal cascade
  const cells = useMemo(() => {
    const grid: { char: string; delay: number; color: string }[][] = []
    for (let r = 0; r < ROWS; r++) {
      const row: { char: string; delay: number; color: string }[] = []
      const line = (lines[r] ?? '').padEnd(COLS, ' ')
      for (let c = 0; c < COLS; c++) {
        const ch = line[c] ?? ' '
        row.push({
          char: ch,
          delay: ((r + c) % 8) * 40 + tick * 0, // stable stagger
          color: TILE_COLORS[(r * 3 + c) % TILE_COLORS.length],
        })
      }
      grid.push(row)
    }
    return grid
  }, [lines, tick])

  const phrase = lines.join(' ')

  return (
    <div
      className={cn('inline-flex flex-col gap-1 rounded-xl bg-neutral-950 p-3 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10', className)}
      role="img"
      aria-label={phrase || 'Split-flap text board'}
    >
      {cells.map((row, r) => (
        <div key={r} className="flex gap-[3px]">
          {row.map((cell, c) => (
            <FlapTile key={`${r}-${c}-${cell.char}`} char={cell.char} delay={cell.delay} colorClass={cell.color} />
          ))}
        </div>
      ))}
    </div>
  )
}
