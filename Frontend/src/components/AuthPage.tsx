import { useState } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'

const api = import.meta.env.VITE_API_URL || 'http://localhost:5000'

type Mode = 'login' | 'register'

export default function AuthPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const emailValid = /^\S+@\S+\.\S+$/.test(email)
  const isRegister = mode === 'register'
  const valid = emailValid && password.length >= (isRegister ? 10 : 1)
    && (!isRegister || (name.trim().length >= 2 && password === confirm))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || loading) return
    setLoading(true); setError('')
    try {
      const res = await fetch(`${api}/api/account/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(isRegister ? { name: name.trim(), email, password } : { email, password }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Something went wrong')
      setDone(true)
      setTimeout(() => onNavigate('/'), 900)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <section className="section-block about-page"><div className="wrap" style={{ textAlign: 'center', padding: '80px 0' }}>
        <CheckCircle2 size={48} color="#16a34a" />
        <h1>{isRegister ? 'Account created' : 'Welcome back'}</h1>
        <p className="lead">Redirecting you to AtellixUI…</p>
      </div></section>
    )
  }

  return (
    <section className="section-block about-page">
      <div className="wrap" style={{ maxWidth: 440, margin: '0 auto', padding: '60px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <span className="eyebrow">{isRegister ? 'JOIN ATELLIXUI' : 'WELCOME BACK'}</span>
          <h1 style={{ fontSize: '2rem' }}>{isRegister ? 'Create your account' : 'Sign in'}</h1>
          <p className="lead" style={{ fontSize: '0.95rem' }}>
            {isRegister ? 'Unlock premium components and save your preferences.' : 'Access your account and premium components.'}
          </p>
        </div>

        <div role="tablist" style={{ display: 'flex', gap: 6, padding: 5, borderRadius: 12, background: 'var(--bg-soft)', border: '1px solid var(--line)', marginBottom: 22 }}>
          {(['login', 'register'] as Mode[]).map((m) => (
            <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => { setMode(m); setError(''); setConfirm('') }}
              style={{
                flex: 1, padding: '9px 0', border: 0, borderRadius: 9, cursor: 'pointer', font: 'inherit',
                fontSize: '0.85rem', fontWeight: 650,
                background: mode === m ? 'var(--panel)' : 'transparent',
                color: mode === m ? 'var(--text)' : 'var(--muted)',
                boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}>
              {m === 'login' ? 'Sign in' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
          {isRegister && (
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--muted)' }}>Full name</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--panel)' }}>
                <User size={15} color="var(--muted)" />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Cooper" autoComplete="name"
                  style={{ flex: 1, padding: '11px 0', border: 0, background: 'none', outline: 'none', font: 'inherit', color: 'var(--text)' }} />
              </span>
            </label>
          )}
          <label style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--muted)' }}>Email</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--panel)' }}>
              <Mail size={15} color="var(--muted)" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required
                style={{ flex: 1, padding: '11px 0', border: 0, background: 'none', outline: 'none', font: 'inherit', color: 'var(--text)' }} />
            </span>
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--muted)' }}>Password{isRegister && ' (min 10 chars)'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--panel)' }}>
              <Lock size={15} color="var(--muted)" />
              <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 10 : 1}
                style={{ flex: 1, padding: '11px 0', border: 0, background: 'none', outline: 'none', font: 'inherit', color: 'var(--text)' }} />
              <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'} style={{ background: 'none', border: 0, cursor: 'pointer', color: 'var(--muted)', padding: 4 }}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>
          {isRegister && (
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--muted)' }}>Confirm password</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', borderRadius: 10, border: `1px solid ${confirm && password !== confirm ? '#dc2626' : 'var(--line)'}`, background: 'var(--panel)' }}>
                <Lock size={15} color="var(--muted)" />
                <input type={showPw ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" autoComplete="new-password" required
                  style={{ flex: 1, padding: '11px 0', border: 0, background: 'none', outline: 'none', font: 'inherit', color: 'var(--text)' }} />
              </span>
              {confirm && password !== confirm && <small style={{ color: '#dc2626' }}>Passwords don't match</small>}
            </label>
          )}

          {error && <div role="alert" style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)', color: '#dc2626', fontSize: '0.82rem' }}>{error}</div>}

          <button type="submit" disabled={!valid || loading} className="btn btn-primary" style={{ marginTop: 6, opacity: valid && !loading ? 1 : 0.55, cursor: valid && !loading ? 'pointer' : 'not-allowed' }}>
            {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={15} />
          </button>

          <p style={{ fontSize: '0.75rem', color: 'var(--muted)', textAlign: 'center', margin: 0 }}>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <button type="button" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError('') }} style={{ background: 'none', border: 0, color: 'var(--accent)', fontWeight: 650, cursor: 'pointer', fontSize: '0.75rem' }}>
              {isRegister ? 'Sign in' : 'Register'}
            </button>
          </p>
        </form>
      </div>
    </section>
  )
}
