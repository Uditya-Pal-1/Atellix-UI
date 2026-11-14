import { useState } from 'react'

export default function CtaBannerPreview() {
  const [copied, setCopied] = useState(false)

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText('npm install atellix-ui')
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="demo-stack" style={{ padding: 0 }}>
      <section
        aria-label="Call to action banner preview"
        style={{
          position: 'relative', overflow: 'hidden', borderRadius: 18, padding: '34px 28px',
          background: 'linear-gradient(120deg, #1c1917 0%, #292019 55%, #431407 100%)',
          color: '#fafaf9', textAlign: 'center',
        }}
      >
        <div aria-hidden="true" style={{
          position: 'absolute', inset: '-40% -10% auto', height: 240,
          background: 'radial-gradient(ellipse at center, rgba(234,88,12,0.4), transparent 65%)',
          filter: 'blur(10px)',
        }} />
        <span style={{ position: 'relative', fontSize: '0.7rem', letterSpacing: '0.18em', color: '#fdba74', fontWeight: 700 }}>
          EARLY ACCESS
        </span>
        <h3 style={{ position: 'relative', margin: '10px 0 8px', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
          Build interfaces that feel inevitable.
        </h3>
        <p style={{ position: 'relative', margin: '0 auto 20px', maxWidth: 380, fontSize: '0.9rem', color: '#d6d3d1', lineHeight: 1.6 }}>
          74 production-ready components, two themes, and tokens that keep every surface consistent.
        </p>
        <div style={{ position: 'relative', display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="demo-button demo-button-primary">Get started</button>
          <button
            type="button"
            className="demo-button"
            onClick={copyCommand}
            style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.16)', cursor: 'pointer' }}
          >
            {copied ? 'Copied!' : 'Copy install command'}
          </button>
        </div>
      </section>
      <span className="demo-hint">CTA band · primary action + working copy-to-clipboard</span>
    </div>
  )
}
