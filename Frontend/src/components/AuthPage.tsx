import { useState } from 'react'
import BackHomeLink from './BackHomeLink'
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
  const [resetSent, setResetSent] = useState(false)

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

  const forgotPassword = async () => {
    if (!emailValid || loading) { setError('Enter your email first, then tap Forgot password.'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch(`${api}/api/account/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Request failed')
      setResetSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally { setLoading(false) }
  }

  if (done) {
    return (
      <section className="w-full py-16 md:py-24 auth-page">
        <div className="mx-auto w-full max-w-[440px] px-4 py-10 text-center sm:px-6">
          <CheckCircle2 size={48} color="#16a34a" />
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-(--text) md:text-5xl">{isRegister ? 'Account created' : 'Welcome back'}</h1>
          <p className="mt-4 text-lg leading-relaxed text-(--muted)">Redirecting you to AtellixUI…</p>
        </div>
      </section>
    )
  }

  return (
    <section className="w-full py-16 md:py-24">
      <div className="mx-auto w-full max-w-[440px] px-4 sm:px-6">
        <div className="rounded-3xl border border-(--line) bg-(--panel) p-8 shadow-xl">
          <div className="mb-7 text-center">
            <BackHomeLink />
            <span className="block text-xs font-bold uppercase tracking-[0.18em] text-(--accent)">{isRegister ? 'JOIN ATELLIXUI' : 'WELCOME BACK'}</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-(--text)">{isRegister ? 'Create your account' : 'Sign in'}</h1>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-(--muted)">
              {isRegister ? 'Unlock premium components and save your preferences.' : 'Access your account and premium components.'}
            </p>
          </div>

          <div role="tablist" className="mb-[22px] flex gap-1.5 rounded-xl border border-(--line) bg-(--bg-soft) p-[5px]">
            {(['login', 'register'] as Mode[]).map((m) => (
              <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => { setMode(m); setError(''); setConfirm('') }}
                className={`flex-1 cursor-pointer rounded-[9px] border-0 py-[9px] text-[0.85rem] font-semibold transition-all duration-150 ${
                  mode === m
                    ? 'bg-(--panel) text-(--text) shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                    : 'bg-transparent text-(--muted)'
                }`}>
                {m === 'login' ? 'Sign in' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="grid gap-3.5">
            {isRegister && (
              <label className="grid gap-1.5">
                <span className="text-[0.78rem] font-semibold text-(--muted)">Full name</span>
                <span className="flex items-center gap-2 rounded-[10px] border border-(--line) bg-(--panel) px-3">
                  <User size={15} color="var(--muted)" />
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Cooper" autoComplete="name"
                    className="w-full flex-1 border-0 bg-transparent py-[11px] font-[inherit] text-(--text) outline-none" />
                </span>
              </label>
            )}
            <label className="grid gap-1.5">
              <span className="text-[0.78rem] font-semibold text-(--muted)">Email</span>
              <span className="flex items-center gap-2 rounded-[10px] border border-(--line) bg-(--panel) px-3">
                <Mail size={15} color="var(--muted)" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required
                  className="w-full flex-1 border-0 bg-transparent py-[11px] font-[inherit] text-(--text) outline-none" />
              </span>
            </label>
            <label className="grid gap-1.5">
              <span className="text-[0.78rem] font-semibold text-(--muted)">Password{isRegister && ' (min 10 chars)'}</span>
              <span className="flex items-center gap-2 rounded-[10px] border border-(--line) bg-(--panel) px-3">
                <Lock size={15} color="var(--muted)" />
                <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 10 : 1}
                  className="w-full flex-1 border-0 bg-transparent py-[11px] font-[inherit] text-(--text) outline-none" />
                <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'} className="cursor-pointer border-0 bg-transparent p-1 text-(--muted)">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </span>
            </label>
            {isRegister && (
              <label className="grid gap-1.5">
                <span className="text-[0.78rem] font-semibold text-(--muted)">Confirm password</span>
                <span className={`flex items-center gap-2 rounded-[10px] bg-(--panel) px-3 ${confirm && password !== confirm ? 'border border-red-600' : 'border border-(--line)'}`}>
                  <Lock size={15} color="var(--muted)" />
                  <input type={showPw ? 'text' : 'password'} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" autoComplete="new-password" required
                    className="w-full flex-1 border-0 bg-transparent py-[11px] font-[inherit] text-(--text) outline-none" />
                </span>
                {confirm && password !== confirm && <small className="text-red-600">Passwords don't match</small>}
              </label>
            )}

            {!isRegister && (
              <button type="button" onClick={forgotPassword} disabled={loading}
                className="self-end cursor-pointer border-0 bg-transparent p-0 text-[0.75rem] font-semibold text-(--accent) hover:underline disabled:opacity-50">
                Forgot password?
              </button>
            )}
            {resetSent && (
              <div role="status" className="rounded-[10px] border border-(--success,#16a34a)/25 bg-(--success,#16a34a)/10 px-3.5 py-2.5 text-[0.82rem] text-(--success,#16a34a)">
                If that email exists, a reset link is on its way — check your inbox.
              </div>
            )}

            {error && <div role="alert" className="rounded-[10px] border border-red-600/25 bg-red-600/10 px-3.5 py-2.5 text-[0.82rem] text-red-600">{error}</div>}

            <button type="submit" disabled={!valid || loading}
              className={`mt-1.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[image:var(--brand-gradient)] px-5 py-[11px] text-[13px] font-semibold text-white transition-opacity ${valid && !loading ? 'opacity-100' : 'cursor-not-allowed opacity-55'}`}>
              {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={15} />
            </button>

            <p className="m-0 text-center text-[0.75rem] text-(--muted)">
              {isRegister ? 'Already have an account? ' : "Don't have an account? "}
              <button type="button" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError('') }} className="cursor-pointer border-0 bg-transparent text-[0.75rem] font-semibold text-(--accent)">
                {isRegister ? 'Sign in' : 'Register'}
              </button>
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
