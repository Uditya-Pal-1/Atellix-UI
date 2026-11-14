import { useState } from 'react'

const tiles = [
  { eyebrow: 'FOUNDATION', title: 'A calmer canvas', className: 'is-large', img: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&q=70' },
  { eyebrow: 'TOKENS', title: 'One source of truth', className: '', img: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=600&q=70' },
  { eyebrow: 'MOTION', title: 'Every detail has intent', className: '', img: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=70' },
  { eyebrow: 'COMPONENTS', title: 'Made to compose', className: 'is-wide', img: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=900&q=70' },
]

export default function BentoLayoutPreview() {
  const [active, setActive] = useState<number | null>(null)

  return (
    <div className="demo-bento-layout">
      {tiles.map((tile, index) => (
        <button
          type="button"
          className={`demo-bento-tile ${tile.className} ${active === index ? 'is-active' : ''}`}
          key={tile.title}
          onClick={() => setActive(active === index ? null : index)}
          onMouseEnter={() => setActive(index)}
          aria-pressed={active === index}
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <img
            src={tile.img}
            alt=""
            aria-hidden="true"
            loading="lazy"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.22, transition: 'opacity 0.3s ease, transform 0.6s ease', transform: active === index ? 'scale(1.06)' : 'scale(1)' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.35))' }} />
          <span style={{ position: 'relative' }}>{tile.eyebrow}</span>
          <strong style={{ position: 'relative' }}>{tile.title}</strong>
          <i aria-hidden="true" style={{ position: 'relative' }}>0{index + 1}</i>
        </button>
      ))}
    </div>
  )
}
