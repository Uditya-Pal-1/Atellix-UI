import { useEffect, useRef, useState } from 'react'

const paintFoil = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.globalCompositeOperation = 'source-over'
  const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  g.addColorStop(0, '#cbd5e1'); g.addColorStop(0.5, '#94a3b8'); g.addColorStop(1, '#64748b')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  // foil texture speckle
  ctx.fillStyle = 'rgba(255,255,255,0.25)'
  for (let i = 0; i < 400; i++) {
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
  }
}

export default function ScratchCardPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (canvasRef.current) paintFoil(canvasRef.current)
  }, [])

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 22, 0, Math.PI * 2)
    ctx.fill()
    // check coverage
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let cleared = 0
    for (let i = 3; i < data.length; i += 40) if (data[i] < 60) cleared++
    if (cleared / (data.length / 40) > 0.45) setRevealed(true)
  }

  return (
    <div className="demo-stack" style={{ alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '100%', maxWidth: 320, aspectRatio: '1.6', borderRadius: 16, overflow: 'hidden', boxShadow: '0 16px 40px -16px rgba(0,0,0,0.4)' }}>
        {/* prize layer */}
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#ea580c,#a855f7)', color: '#fff', textAlign: 'center' }}>
          <div>
            <strong style={{ fontSize: '1.4rem', display: 'block' }}>50% OFF</strong>
            <small>Premium components</small>
          </div>
        </div>
        {/* scratch layer */}
        <canvas
          ref={canvasRef}
          width={640}
          height={400}
          onPointerMove={scratch}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', cursor: 'crosshair', touchAction: 'none' }}
        />
      </div>
      <span className="demo-hint">{revealed ? 'Prize revealed! Scratch again to reset.' : 'Click and drag to scratch the foil'}</span>
      {revealed && <button className="demo-button" type="button" onClick={() => {
        if (canvasRef.current) paintFoil(canvasRef.current)
        setRevealed(false)
      }}>Reset card</button>}
    </div>
  )
}
