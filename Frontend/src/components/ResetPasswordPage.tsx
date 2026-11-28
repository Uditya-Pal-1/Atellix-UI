import { useState } from 'react'
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react'
import BackHomeLink from './BackHomeLink'

const api = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function ResetPasswordPage() {
  const token = new URLSearchParams(window.location.search).get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const valid = password.length >= 10 && password === confirm

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || loading || !token) return
    setLoading(true); setError('')
    try {
      const res = await fetch(`${api}/api/account/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) throw new Error(data.message || 'Reset failed')
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally { setLoading(false) }
  }

  return (
    <section className="w-full py-16 md:py-24">
      <div className="mx-auto w-full max-w-[440px] px-4 sm:px-6">
        <div className="rounded-3xl border border-(--line) bg-(--panel) p-8 shadow-xl">
          <div className="mb-7 text-center">
            <BackHomeLink />
            <span className="block text-xs font-bold uppercase tracking-[0.18em] text-(--accent)">SECURITY</span>
            <h1 className="text-2xl font-extrabold tracking-tight text-(--text)">Reset your password</h1>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-(--muted)">Choose a new password for your account.</p>
          </div>

          {!token ? (
            <p className="text-center text-(--muted)">This reset link is missing its token. Request a new one from the sign-in page.</p>
          ) : done ? (
            <div className="py-6 text-center">
              <CheckCircle2 size={44} color="var(--success,#16a34a)" />
              <p className="mt-3 text-(--muted)">Password updated — you can sign in now.</p>
              <a href="/login" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[image:var(--brand-gradient)] px-5 py-2.5 text-sm font-semibold text-white no-underline">Sign in <ArrowRight size={14} /></a>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-3.5">
              <label className="grid gap-1.5">
                <span className="text-[0.78rem] font-semibold text-(--muted)">New password (min 10 chars)</span>
                <span className="flex items-center gap-2 rounded-[10px] border border-(--line) bg-(--panel) px-3">
                  <Lock size={15} color="var(--muted)" />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" autoComplete="new-password" required minLength={10}
                    className="w-full flex-1 border-0 bg-transparent py-[11px] font-[inherit] text-(--text) outline-none" />
                </span>
              </label>
              <label className="grid gap-1.5">
                <span className="text-[0.78rem] font-semibold text-(--muted)">Confirm password</span>
                <span className={`flex items-center gap-2 rounded-[10px] bg-(--panel) px-3 ${confirm && password !== confirm ? 'border border-red-600' : 'border border-(--line)'}`}>
                  <Lock size={15} color="var(--muted)" />
                  <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" autoComplete="new-password" required
                    className="w-full flex-1 border-0 bg-transparent py-[11px] font-[inherit] text-(--text) outline-none" />
                </span>
                {confirm && password !== confirm && <small className="text-red-600">Passwords don't match</small>}
              </label>

              {error && <div role="alert" className="rounded-[10px] border border-red-600/25 bg-red-600/10 px-3.5 py-2.5 text-[0.82rem] text-red-600">{error}</div>}

              <button type="submit" disabled={!valid || loading}
                className={`mt-1.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[image:var(--brand-gradient)] px-5 py-[11px] text-[13px] font-semibold text-white transition-opacity ${valid && !loading ? 'opacity-100' : 'cursor-not-allowed opacity-55'}`}>
                {loading ? 'Updating…' : 'Update password'} <ArrowRight size={15} />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
