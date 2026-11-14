import { useRef, useState, type MouseEvent } from 'react'

const layers = [
  { src: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80', label: 'Warm studio' },
  { src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80', label: 'Developer desk' },
  { src: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80', label: 'Calm workspace' },
]

export default function InteractiveImagePreview() {
  const [index, setIndex] = useState(0)
  const [glitch, setGlitch] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    frameRef.current?.style.setProperty('--rx', `${(-py * 10).toFixed(2)}deg`)
    frameRef.current?.style.setProperty('--ry', `${(px * 12).toFixed(2)}deg`)
    frameRef.current?.style.setProperty('--gx', `${(px * 14).toFixed(1)}px`)
    frameRef.current?.style.setProperty('--gy', `${(py * 10).toFixed(1)}px`)
  }

  const reset = () => {
    frameRef.current?.style.setProperty('--rx', '0deg')
    frameRef.current?.style.setProperty('--ry', '0deg')
    frameRef.current?.style.setProperty('--gx', '0px')
    frameRef.current?.style.setProperty('--gy', '0px')
  }

  return (
    <div className="demo-stack">
      <div
        ref={frameRef}
        onMouseMove={onMove}
        onMouseLeave={reset}
        onPointerDown={() => setGlitch(true)}
        onPointerUp={() => setGlitch(false)}
        onPointerLeave={() => { reset(); setGlitch(false) }}
        role="img"
        aria-label={`Interactive image: ${layers[index].label}`}
        style={{
          position: 'relative', aspectRatio: '16/10', borderRadius: 16, overflow: 'hidden',
          transform: 'perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
          transition: 'transform 0.15s ease-out', cursor: 'crosshair',
          boxShadow: '0 24px 60px -24px rgba(0,0,0,0.45)',
        }}
      >
        {/* RGB split displacement layers */}
        <img src={layers[index].src} alt="" aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.25) contrast(1.05)' }} />
        {glitch && (
          <>
            <img src={layers[index].src} alt="" aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                transform: 'translate(var(--gx, 0px), var(--gy, 0px))', mixBlendMode: 'screen',
                filter: 'saturate(3) hue-rotate(40deg) brightness(1.2)', opacity: 0.55 }} />
            <img src={layers[index].src} alt="" aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                transform: 'translate(calc(var(--gx, 0px) * -1), calc(var(--gy, 0px) * -1))', mixBlendMode: 'screen',
                filter: 'saturate(3) hue-rotate(-50deg) brightness(1.1)', opacity: 0.45 }} />
          </>
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.55))' }} />
        <span style={{ position: 'absolute', left: 14, bottom: 12, color: '#fff', fontSize: '0.85rem', fontWeight: 600 }}>
          {layers[index].label}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {layers.map((layer, i) => (
          <button key={layer.label} type="button" className={`demo-button ${i === index ? 'demo-button-primary' : ''}`}
            onClick={() => setIndex(i)} aria-pressed={i === index}>
            {layer.label}
          </button>
        ))}
      </div>
      <span className="demo-hint">Move your cursor — tilt + RGB displacement · press and hold for glitch</span>
    </div>
  )
}
