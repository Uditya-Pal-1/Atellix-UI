import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

/* ------------------------------------------------------------------ */
/*  Original AtellixUI mechanical keyboard — no third-party source.    */
/* ------------------------------------------------------------------ */

const KEY_ROWS: { keys: { label: ReactNode; code: string; wide?: number }[] }[] = [
  {
    keys: [
      { label: 'esc', code: 'Escape', wide: 1.4 },
      { label: 'F1', code: 'F1' }, { label: 'F2', code: 'F2' }, { label: 'F3', code: 'F3' },
      { label: 'F4', code: 'F4' }, { label: 'F5', code: 'F5' }, { label: 'F6', code: 'F6' },
      { label: 'F7', code: 'F7' }, { label: 'F8', code: 'F8' }, { label: 'F9', code: 'F9' },
      { label: 'F10', code: 'F10' }, { label: 'F11', code: 'F11' }, { label: 'F12', code: 'F12' },
      { label: '⏻', code: 'Power', wide: 1.2 },
    ],
  },
  {
    keys: [
      { label: '`', code: 'Backquote' }, { label: '1', code: 'Digit1' }, { label: '2', code: 'Digit2' },
      { label: '3', code: 'Digit3' }, { label: '4', code: 'Digit4' }, { label: '5', code: 'Digit5' },
      { label: '6', code: 'Digit6' }, { label: '7', code: 'Digit7' }, { label: '8', code: 'Digit8' },
      { label: '9', code: 'Digit9' }, { label: '0', code: 'Digit0' }, { label: '-', code: 'Minus' },
      { label: '=', code: 'Equal' }, { label: '⌫', code: 'Backspace', wide: 2 },
    ],
  },
  {
    keys: [
      { label: 'Tab', code: 'Tab', wide: 1.5 },
      { label: 'Q', code: 'KeyQ' }, { label: 'W', code: 'KeyW' }, { label: 'E', code: 'KeyE' },
      { label: 'R', code: 'KeyR' }, { label: 'T', code: 'KeyT' }, { label: 'Y', code: 'KeyY' },
      { label: 'U', code: 'KeyU' }, { label: 'I', code: 'KeyI' }, { label: 'O', code: 'KeyO' },
      { label: 'P', code: 'KeyP' }, { label: '[', code: 'BracketLeft' }, { label: ']', code: 'BracketRight' },
      { label: '\\', code: 'Backslash', wide: 1.5 },
    ],
  },
  {
    keys: [
      { label: 'Caps', code: 'CapsLock', wide: 1.8 },
      { label: 'A', code: 'KeyA' }, { label: 'S', code: 'KeyS' }, { label: 'D', code: 'KeyD' },
      { label: 'F', code: 'KeyF' }, { label: 'G', code: 'KeyG' }, { label: 'H', code: 'KeyH' },
      { label: 'J', code: 'KeyJ' }, { label: 'K', code: 'KeyK' }, { label: 'L', code: 'KeyL' },
      { label: ';', code: 'Semicolon' }, { label: "'", code: 'Quote' }, { label: 'Enter', code: 'Enter', wide: 2.2 },
    ],
  },
  {
    keys: [
      { label: '⇧', code: 'ShiftLeft', wide: 2.3 },
      { label: 'Z', code: 'KeyZ' }, { label: 'X', code: 'KeyX' }, { label: 'C', code: 'KeyC' },
      { label: 'V', code: 'KeyV' }, { label: 'B', code: 'KeyB' }, { label: 'N', code: 'KeyN' },
      { label: 'M', code: 'KeyM' }, { label: ',', code: 'Comma' }, { label: '.', code: 'Period' },
      { label: '/', code: 'Slash' }, { label: '⇧', code: 'ShiftRight', wide: 2.7 },
    ],
  },
  {
    keys: [
      { label: 'fn', code: 'Fn', wide: 1.2 }, { label: '⌃', code: 'ControlLeft', wide: 1.3 },
      { label: '⌥', code: 'AltLeft', wide: 1.3 }, { label: '⌘', code: 'MetaLeft', wide: 1.5 },
      { label: '', code: 'Space', wide: 7 },
      { label: '⌘', code: 'MetaRight', wide: 1.5 }, { label: '⌥', code: 'AltRight', wide: 1.3 },
      { label: '◀', code: 'ArrowLeft' }, { label: '▲▼', code: 'ArrowUp', wide: 1.6 },
      { label: '▶', code: 'ArrowRight' },
    ],
  },
]

const KEY_LABELS: Record<string, string> = {
  Escape: 'esc', Backspace: 'del', Tab: 'tab', Enter: 'return', CapsLock: 'caps',
  ShiftLeft: 'shift', ShiftRight: 'shift', ControlLeft: 'ctrl', ControlRight: 'ctrl',
  AltLeft: 'opt', AltRight: 'opt', MetaLeft: 'cmd', MetaRight: 'cmd', Space: 'space',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
}

const displayLabel = (code: string): string => {
  if (KEY_LABELS[code]) return KEY_LABELS[code]
  if (code.startsWith('Key')) return code.slice(3)
  if (code.startsWith('Digit')) return code.slice(5)
  if (/^F\d+$/.test(code)) return code
  return code
}

interface KeyProps {
  code: string
  label?: ReactNode
  wide?: number
  pressed: Set<string>
  onPress: (code: string, down: boolean) => void
}

const Key = ({ code, label, wide = 1, pressed, onPress }: KeyProps) => {
  const isPressed = pressed.has(code)
  const isWide = (wide ?? 1) > 1.5
  return (
    <button
      type="button"
      aria-label={`${displayLabel(code)} key`}
      aria-pressed={isPressed}
      onMouseDown={() => onPress(code, true)}
      onMouseUp={() => onPress(code, false)}
      onMouseLeave={() => onPress(code, false)}
      className={cn(
        'relative flex h-10 items-center justify-center rounded-[6px] font-mono text-[11px] font-bold tracking-wide text-neutral-200',
        'bg-[linear-gradient(180deg,#4b4b52_0%,#3a3a41_45%,#2b2b31_100%)]',
        'shadow-[0_3px_0_rgba(0,0,0,0.7),0_6px_12px_-4px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-2px_3px_rgba(0,0,0,0.35)]',
        'transition-all duration-75 hover:bg-[linear-gradient(180deg,#56565e_0%,#42424a_45%,#33333a_100%)]',
        isPressed && 'translate-y-[3px] bg-[linear-gradient(180deg,#33333a_0%,#2b2b31_100%)] shadow-[0_0_0_1.5px_rgba(234,88,12,0.6),0_0_18px_-2px_rgba(234,88,12,0.55),0_1px_0_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)]',
        isWide && 'text-[10px]',
      )}
      style={{ flex: `${wide} 1 0`, minWidth: 0 }}
    >
      {/* top-face highlight */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-1 top-[3px] h-[45%] rounded-t-[4px] bg-white/[0.07]" />
      <span className="relative">{label ?? displayLabel(code)}</span>
    </button>
  )
}

export const Keyboard = ({ className }: { className?: string }) => {
  const [pressed, setPressed] = useState<Set<string>>(new Set())
  const [lastKey, setLastKey] = useState<string | null>(null)
  const [keystroke, setKeystroke] = useState(0)

  const handlePress = (code: string, down: boolean) => {
    setPressed((current) => {
      const next = new Set(current)
      if (down) next.add(code)
      else next.delete(code)
      return next
    })
    if (down) {
      setLastKey(displayLabel(code))
      setKeystroke((k) => k + 1)
    }
  }

  // Track real keyboard input too
  useEffect(() => {
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      const code = e.code
      setPressed((current) => new Set(current).add(code))
      setLastKey(displayLabel(code))
      setKeystroke((k) => k + 1)
    }
    const up = (e: globalThis.KeyboardEvent) => {
      setPressed((current) => {
        const next = new Set(current)
        next.delete(e.code)
        return next
      })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  return (
    <div className={cn('flex w-full max-w-3xl flex-col items-center gap-4', className)}>
      {/* keystroke readout */}
      <div className="flex h-12 w-full items-center justify-center overflow-hidden rounded-xl bg-neutral-950/80 ring-1 ring-white/10">
        {lastKey && (
          <span
            key={keystroke}
            className="font-mono text-2xl font-black text-neutral-200"
            style={{ animation: 'kbd-pop 0.25s ease-out' }}
          >
            {lastKey}
          </span>
        )}
      </div>
      <style>{`@keyframes kbd-pop { 0% { transform: scale(0.6); opacity: 0 } 100% { transform: scale(1); opacity: 1 } }`}</style>

      {/* deck */}
      <div
        className="relative w-full rounded-2xl bg-[linear-gradient(180deg,#1a1a1d_0%,#0e0e10_100%)] p-4 shadow-[0_30px_70px_-16px_rgba(0,0,0,0.8),0_0_80px_-24px_rgba(234,88,12,0.35)] ring-1 ring-white/10"
        style={{ animation: 'kbd-float 7s ease-in-out infinite' }}
      >
        {/* ambient underglow strip */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 -bottom-3 h-6 rounded-full bg-orange-500/25 blur-xl" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        <div className="relative flex flex-col gap-1.5">
          {KEY_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-1.5">
              {row.keys.map((key) => (
                <Key
                  key={key.code + key.label}
                  code={key.code}
                  label={key.label || undefined}
                  wide={key.wide}
                  pressed={pressed}
                  onPress={handlePress}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const Keypad = Keyboard
