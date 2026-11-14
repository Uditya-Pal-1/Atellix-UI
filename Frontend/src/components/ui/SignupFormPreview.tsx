import { useState } from 'react'
import { ArrowRight, CheckCircle2, Mail, Phone, Globe, Code2 } from 'lucide-react'

export default function SignupFormPreview() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [method, setMethod] = useState<'email' | 'google' | 'github' | 'phone'>('email')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [terms, setTerms] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const emailValid = /.+@.+\..+/.test(email)
  const passValid = password.length >= 8
  const matchValid = password === confirm && confirm.length > 0
  const valid = method === 'email'
    ? name.trim().length > 1 && emailValid && passValid && matchValid && terms
    : otpSent && otp.length === 6

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (valid) setSubmitted(true)
  }

  const oauthBtn = (m: 'google' | 'github' | 'phone', icon: React.ReactNode, label: string) => (
    <button key={m} type="button" onClick={() => setMethod(m)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%',
        padding: '11px 16px', borderRadius: 12, fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
        border: `1.5px solid ${method === m ? 'var(--accent,#ea580c)' : 'var(--line,#e7e5e4)'}`,
        background: method === m ? 'color-mix(in srgb, var(--accent,#ea580c) 8%, transparent)' : 'var(--panel,#fff)',
        color: 'var(--text,#1c1917)', transition: 'all 0.15s ease', font: 'inherit',
      }}>
      {icon} {label}
    </button>
  )

  return (
    <form className="demo-stack" onSubmit={submit} style={{ maxWidth: 380 }}>
      <div style={{ textAlign: 'center' }}>
        <strong style={{ fontSize: '1.15rem' }}>Create your account</strong>
        <p className="demo-hint" style={{ margin: '4px 0 0' }}>Free forever · Premium components unlock with login</p>
      </div>

      {submitted ? (
        <div className="demo-result" role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', padding: 20 }}>
          <CheckCircle2 size={22} color="#16a34a" /> Welcome, {name.split(' ')[0] || 'there'}! You're in.
        </div>
      ) : (
        <>
          {method === 'email' ? (
            <>
              <label className="demo-field">
                <span className="demo-field-label">Full name</span>
                <input placeholder="Jane Cooper" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label className="demo-field">
                <span className="demo-field-label">Work email</span>
                <input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </label>
              <label className="demo-field">
                <span className="demo-field-label">Password</span>
                <input type="password" placeholder="8+ characters" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
              </label>
              <label className="demo-field">
                <span className="demo-field-label">Confirm password</span>
                <input type="password" placeholder="Repeat password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
              </label>
              {confirm.length > 0 && !matchValid && <small style={{ color: '#dc2626', fontSize: '0.72rem' }}>Passwords don't match</small>}
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--muted,#78716c)' }}>
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ marginTop: 2 }} />
                <span>I agree to the Terms of Service and Privacy Policy</span>
              </label>
            </>
          ) : method === 'phone' ? (
            <>
              {!otpSent ? (
                <>
                  <label className="demo-field">
                    <span className="demo-field-label">Phone number</span>
                    <input type="tel" placeholder="+91 98765 43210" inputMode="tel" />
                  </label>
                  <button className="demo-button demo-button-primary" type="button" onClick={() => setOtpSent(true)} style={{ justifyContent: 'center' }}>
                    <Phone size={14} /> Send OTP
                  </button>
                </>
              ) : (
                <>
                  <label className="demo-field">
                    <span className="demo-field-label">Enter OTP</span>
                    <input inputMode="numeric" maxLength={6} placeholder="••••••" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} style={{ textAlign: 'center', letterSpacing: '0.4em', fontSize: '1.2rem' }} />
                  </label>
                  <span className="demo-hint">Demo OTP: any 6 digits</span>
                </>
              )}
            </>
          ) : (
            <div className="demo-result" style={{ padding: 16, textAlign: 'center' }}>
              {method === 'google' ? <Globe size={22} /> : <Code2 size={22} />}
              <p style={{ margin: '8px 0 0', fontSize: '0.82rem' }}>
                {method === 'google' ? 'Continue with Google' : 'Continue with GitHub'} — OAuth redirect would open here. Wire to your provider's auth endpoint.
              </p>
            </div>
          )}

          {method === 'email' && (
            <button className="demo-button demo-button-primary" type="submit" disabled={!valid}
              style={{ opacity: valid ? 1 : 0.55, cursor: valid ? 'pointer' : 'not-allowed', justifyContent: 'center' }}>
              Create account <ArrowRight size={14} />
            </button>
          )}

          <div style={{ display: 'grid', gap: 8, marginTop: 4 }}>
            <span className="demo-hint" style={{ textAlign: 'center' }}>Or sign up with</span>
            {oauthBtn('google', <Globe size={15} />, 'Google')}
            {oauthBtn('github', <Code2 size={15} />, 'GitHub')}
            {oauthBtn('phone', <Phone size={15} />, 'Phone + OTP')}
            <button type="button" onClick={() => { setMethod('email'); setOtp(''); setOtpSent(false) }}
              style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: '0.78rem', color: 'var(--accent,#ea580c)', fontWeight: 600 }}>
              <Mail size={12} style={{ display: 'inline', marginRight: 4 }} />Use email instead
            </button>
          </div>
        </>
      )}
    </form>
  )
}
