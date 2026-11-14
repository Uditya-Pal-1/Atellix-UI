import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const slides = [
  { src: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80', title: 'Structure', sub: 'Grid-first layouts' },
  { src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80', title: 'Contrast', sub: 'Tokens that adapt' },
  { src: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80', title: 'Balance', sub: 'Motion with intent' },
]

export default function ImageCarouselPreview() {
  const [slide, setSlide] = useState(0)

  return (
    <div className="demo-stack" style={{ alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '100%', maxWidth: 420, aspectRatio: '16/10', borderRadius: 16, overflow: 'hidden', boxShadow: '0 20px 50px -18px rgba(0,0,0,0.4)' }}>
        {slides.map((s, i) => (
          <div
            key={s.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}: ${s.title}`}
            aria-hidden={i !== slide}
            style={{
              position: 'absolute', inset: 0, opacity: i === slide ? 1 : 0,
              transform: i === slide ? 'scale(1)' : 'scale(1.04)',
              transition: 'opacity 0.5s ease, transform 0.7s ease',
            }}
          >
            <img src={s.src} alt={s.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.65))' }} />
            <div style={{ position: 'absolute', left: 18, bottom: 16, color: '#fff' }}>
              <strong style={{ fontSize: '1.1rem', display: 'block' }}>{s.title}</strong>
              <small style={{ opacity: 0.8 }}>{s.sub}</small>
            </div>
          </div>
        ))}
        <button type="button" aria-label="Previous slide" onClick={() => setSlide((v) => (v + slides.length - 1) % slides.length)}
          style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 34, height: 34, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,0.45)', color: '#fff', cursor: 'pointer', display: 'grid', placeItems: 'center', backdropFilter: 'blur(6px)' }}>
          <ChevronLeft size={17} />
        </button>
        <button type="button" aria-label="Next slide" onClick={() => setSlide((v) => (v + 1) % slides.length)}
          style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 34, height: 34, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,0.45)', color: '#fff', cursor: 'pointer', display: 'grid', placeItems: 'center', backdropFilter: 'blur(6px)' }}>
          <ChevronRight size={17} />
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8 }} role="tablist" aria-label="Slides">
        {slides.map((s, i) => (
          <button key={s.title} type="button" role="tab" aria-selected={i === slide} aria-label={`Go to slide ${i + 1}`}
            onClick={() => setSlide(i)}
            style={{ width: i === slide ? 26 : 8, height: 8, borderRadius: 999, border: 0, cursor: 'pointer', background: i === slide ? 'var(--accent,#ea580c)' : 'var(--line,#d6d3d1)', transition: 'all 0.25s ease' }} />
        ))}
      </div>
    </div>
  )
}
