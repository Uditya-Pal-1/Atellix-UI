import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Crown, RefreshCw, Users } from 'lucide-react'

const api = import.meta.env.VITE_API_URL || 'http://localhost:5000'

type AdminUser = { _id: string; name: string; email: string; role: 'user' | 'admin'; createdAt: string; lastLoginAt: string | null }
type Stats = { users: number; reviews: number; inquiries: number; admins: number; latestUsers: AdminUser[] }

export default function AdminPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [state, setState] = useState<'loading' | 'denied' | 'ready'>('loading')
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async (p = 1) => {
    try {
      const [sRes, uRes] = await Promise.all([
        fetch(`${api}/api/account/admin/stats`, { credentials: 'include' }),
        fetch(`${api}/api/account/admin/users?page=${p}&limit=15`, { credentials: 'include' }),
      ])
      if (sRes.status === 401 || sRes.status === 403) { setState('denied'); return }
      const sData = await sRes.json()
      const uData = await uRes.json()
      if (!sData.success) throw new Error(sData.message || 'Failed to load')
      setStats(sData.stats)
      setUsers(uData.users || [])
      setTotal(uData.total || 0)
      setPages(uData.pages || 1)
      setPage(p)
      setState('ready')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data')
      setState('denied')
    }
  }, [])

  useEffect(() => { void load(1) }, [load])

  const toggleRole = async (u: AdminUser) => {
    setBusy(u._id); setError('')
    try {
      const res = await fetch(`${api}/api/account/admin/users/${u._id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role: u.role === 'admin' ? 'user' : 'admin' }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Update failed')
      await load(page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setBusy('')
    }
  }

  if (state === 'loading') {
    return <section className="section-block about-page"><div className="wrap" style={{ textAlign: 'center', padding: '100px 0' }}><RefreshCw className="spin" /> Loading admin…</div></section>
  }

  if (state === 'denied') {
    return (
      <section className="section-block about-page"><div className="wrap" style={{ textAlign: 'center', padding: '80px 0' }}>
        <Users size={40} style={{ color: 'var(--muted)' }} />
        <h1>Admin access required</h1>
        <p className="lead">{error || 'Sign in with an admin account to continue.'}</p>
        <button className="btn btn-primary" onClick={() => onNavigate('/login')} style={{ marginTop: 12 }}>Go to sign in</button>
      </div></section>
    )
  }

  return (
    <section className="section-block about-page">
      <div className="wrap" style={{ padding: '48px 0 80px' }}>
        <button type="button" onClick={() => onNavigate('/')} style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer', fontSize: '0.85rem', display: 'inline-flex', gap: 6, alignItems: 'center', marginBottom: 20 }}>
          <ArrowLeft size={15} /> Back to site
        </button>
        <span className="eyebrow">ADMIN PANEL</span>
        <h1>Dashboard</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, margin: '28px 0' }}>
          {[
            { label: 'Users', value: stats?.users ?? 0 },
            { label: 'Reviews', value: stats?.reviews ?? 0 },
            { label: 'Inquiries', value: stats?.inquiries ?? 0 },
            { label: 'Admins', value: stats?.admins ?? 0 },
          ].map((s) => (
            <div key={s.label} className="card" style={{ padding: '18px 20px' }}>
              <span style={{ fontSize: '0.7rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--muted)' }}>{s.label}</span>
              <strong style={{ display: 'block', fontSize: '1.8rem', marginTop: 6 }}>{s.value}</strong>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: '1.1rem' }}>Registered users <small style={{ color: 'var(--muted)', fontWeight: 400 }}>({total})</small></h2>
        {error && <p style={{ color: '#dc2626', fontSize: '0.85rem' }}>{error}</p>}
        <div style={{ overflowX: 'auto', border: '1px solid var(--line)', borderRadius: 14, marginTop: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                <th style={{ padding: '12px 16px' }}>User</th><th style={{ padding: '12px 16px' }}>Joined</th><th style={{ padding: '12px 16px' }}>Last login</th><th style={{ padding: '12px 16px' }}>Role</th><th style={{ padding: '12px 16px' }}></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <strong>{u.name}</strong><br /><small style={{ color: 'var(--muted)' }}>{u.email}</small>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--muted)' }}>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 999, fontSize: '0.7rem', fontWeight: 700, background: u.role === 'admin' ? 'rgba(234,88,12,0.12)' : 'var(--bg-soft)', color: u.role === 'admin' ? 'var(--accent-strong)' : 'var(--muted)' }}>
                      {u.role === 'admin' && <Crown size={11} />}{u.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button type="button" disabled={busy === u._id} onClick={() => toggleRole(u)}
                      style={{ padding: '6px 14px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', border: '1px solid var(--line)', background: 'var(--panel)', color: 'var(--text)', opacity: busy === u._id ? 0.5 : 1 }}>
                      {busy === u._id ? '…' : u.role === 'admin' ? 'Demote' : 'Make admin'}
                    </button>
                  </td>
                </tr>
              ))}
              {!users.length && <tr><td colSpan={5} style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>No users yet.</td></tr>}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'center' }}>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" onClick={() => load(p)} aria-current={p === page}
                style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid var(--line)', cursor: 'pointer', fontWeight: 600, background: p === page ? 'var(--accent)' : 'var(--panel)', color: p === page ? '#fff' : 'var(--text)' }}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
