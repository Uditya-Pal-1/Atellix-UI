export default function LoaderPreview() {
  return (
    <div className="demo-stack" style={{ alignItems: 'center', gap: 26 }}>
      {/* ring spinner */}
      <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
        <span className="ld-ring" aria-label="Loading" />
        <span className="ld-dots"><i /><i /><i /></span>
        <span className="ld-bars"><i /><i /><i /><i /><i /></span>
      </div>
      <span className="demo-hint">Spinner ring · bouncing dots · equalizer bars</span>
      <style>{`
        .ld-ring{width:34px;height:34px;border-radius:50%;border:3px solid var(--line,#e7e5e4);border-top-color:var(--accent,#ea580c);animation:ld-spin .8s linear infinite}
        @keyframes ld-spin{to{transform:rotate(360deg)}}
        .ld-dots{display:flex;gap:6px}
        .ld-dots i{width:9px;height:9px;border-radius:50%;background:var(--accent,#ea580c);animation:ld-bounce 1.2s ease-in-out infinite}
        .ld-dots i:nth-child(2){animation-delay:.15s}.ld-dots i:nth-child(3){animation-delay:.3s}
        @keyframes ld-bounce{0%,80%,100%{transform:scale(.5);opacity:.4}40%{transform:scale(1);opacity:1}}
        .ld-bars{display:flex;gap:4px;align-items:flex-end;height:26px}
        .ld-bars i{width:6px;border-radius:3px;background:var(--accent,#ea580c);animation:ld-eq 1s ease-in-out infinite}
        .ld-bars i:nth-child(1){height:40%;animation-delay:0s}.ld-bars i:nth-child(2){height:90%;animation-delay:.12s}
        .ld-bars i:nth-child(3){height:60%;animation-delay:.24s}.ld-bars i:nth-child(4){height:100%;animation-delay:.36s}
        .ld-bars i:nth-child(5){height:50%;animation-delay:.48s}
        @keyframes ld-eq{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
      `}</style>
    </div>
  )
}
