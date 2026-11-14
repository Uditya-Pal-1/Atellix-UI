import { useState } from 'react'

export default function RatingPreview() {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const value = hover || rating

  return (
    <div className="demo-stack" style={{ alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: 8 }} role="radiogroup" aria-label="Rate this component">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            style={{
              fontSize: '2rem', lineHeight: 1, cursor: 'pointer', background: 'none', border: 0, padding: 4,
              transform: value >= star ? 'scale(1.15)' : 'scale(1)',
              transition: 'transform 0.15s ease, color 0.15s ease',
              color: value >= star ? '#f59e0b' : 'var(--line, #d6d3d1)',
              textShadow: value >= star ? '0 0 16px rgba(245,158,11,0.4)' : 'none',
            }}
          >
            ★
          </button>
        ))}
      </div>
      <span className="demo-hint" aria-live="polite">
        {rating ? `You rated ${rating} / 5` : 'Hover and click to rate'}
      </span>
    </div>
  )
}
