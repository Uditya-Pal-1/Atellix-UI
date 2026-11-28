import { useCallback, useEffect, useMemo, useState } from 'react'
import BackHomeLink from './BackHomeLink'
import {
  Activity, BarChart3, Component as ComponentIcon, Download,
  Inbox, LayoutDashboard, LogOut, Menu, Search, Settings, Star, Trash2,
  TrendingUp, Users, X,
} from 'lucide-react'

import { API_URL, apiCall } from '../lib/api'
const call = apiCall

type Tab = 'overview' | 'analytics' | 'users' | 'components' | 'reviews' | 'inquiries' | 'logs' | 'settings'

interface UserRow { _id: string; name: string; email: string; role: string; createdAt: string; lastLoginAt: string | null }
interface ReviewRow { _id: string; rating: number; message: string; status: string; createdAt: string; author?: { name: string; email: string } }
interface InquiryRow { _id: string; name: string; email: string; projectType: string; message: string; status: string; createdAt: string }
interface CompRow { _id: string; componentId: string; name: string; category: string; summary: string; previewFile: string; featured: boolean; premium: boolean; status: string; downloads: number; views: number }
interface LogRow { _id: string; actorEmail: string; action: string; target: string; createdAt: string }
interface Analytics { users: { _id: string; count: number }[]; reviews: { _id: string; count: number }[]; inquiries: { _id: string; count: number }[]; components: { _id: string; count: number; downloads: number }[]; totals: { totalUsers: number; newUsers: number; activeUsers: number; admins: number } }

/* ---------- tiny chart primitives (no deps) ---------- */
function Sparkline({ data, color = '#ea580c' }: { data: number[]; color?: string }) {
  if (data.length < 2) return <div className="h-7" />
  const max = Math.max(...data, 1)
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${28 - (v / max) * 26}`).join(' ')
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="block h-7 w-full" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function Bars({ data, color = '#ea580c' }: { data: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex h-35 items-end gap-1.5">
      {data.map((d) => (
        <div key={d.label} title={`${d.label}: ${d.value}`} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="text-[0.62rem] text-(--muted)">{d.value || ''}</span>
          <div
            className="w-full rounded-t-md opacity-85 transition-[height] duration-300"
            style={{ height: `${Math.max(4, (d.value / max) * 100)}%`, background: color }}
          />
          <span className="max-w-full truncate text-[0.6rem] text-(--muted)">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function Donut({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  const r = 15.915
  const offsets = segments.reduce<number[]>((acc, _seg, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + (segments[i - 1].value / total) * 100)
    return acc
  }, [])
  return (
    <div className="flex flex-wrap items-center gap-4.5">
      <svg viewBox="0 0 42 42" className="h-35 w-35 -rotate-90" role="img" aria-label="Distribution chart">
        <circle cx="21" cy="21" r={r} fill="none" stroke="var(--line)" strokeWidth="5" />
        {segments.map((s, i) => {
          const pct = (s.value / total) * 100
          return (
            <circle key={s.label} cx="21" cy="21" r={r} fill="none" stroke={s.color} strokeWidth="5"
              strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-offsets[i]} strokeLinecap="butt" />
          )
        })}
        <text x="21" y="21" textAnchor="middle" dominantBaseline="central" fill="var(--text)" fontSize="7" fontWeight="700" transform="rotate(90 21 21)">{total}</text>
      </svg>
      <div className="grid gap-1.5 text-[0.8rem]">
        {segments.map((s) => (
          <span key={s.label} className="flex items-center gap-2">
            <i className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
            {s.label} <b>{s.value}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

const NAV: { group: string; items: { id: Tab; label: string; icon: typeof Users }[] }[] = [
  { group: 'Overview', items: [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ] },
  { group: 'Management', items: [
    { id: 'users', label: 'Users', icon: Users },
    { id: 'components', label: 'Components', icon: ComponentIcon },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  ] },
  { group: 'Monitoring', items: [
    { id: 'logs', label: 'Activity Logs', icon: Activity },
  ] },
  { group: 'Configuration', items: [
    { id: 'settings', label: 'Settings', icon: Settings },
  ] },
]

/* ---------- reusable class strings ---------- */
const th = 'px-3 py-2.5 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-(--muted) border-b border-(--line) whitespace-nowrap'
const td = 'px-3 py-2.5 align-middle text-sm border-b border-(--line)'
const inputCls = 'rounded-xl border border-(--line) bg-(--panel) px-3 py-2 text-sm text-(--text) outline-none'
const btnSecondary = 'rounded-full border border-(--line) bg-(--panel) px-3 py-1.5 text-sm cursor-pointer'
const btnPrimary = 'rounded-full bg-[image:var(--brand-gradient)] px-4 py-2 text-sm font-semibold text-white cursor-pointer'
const btnDanger = 'rounded-full border border-(--line) bg-(--panel) px-3 py-1.5 text-sm cursor-pointer text-red-600'
const cardCls = 'rounded-2xl border border-(--line) bg-(--panel)'
const badgeOutline = 'inline-flex items-center rounded-full border border-(--line) px-2.5 py-0.5 text-xs'

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [tab, setTab] = useState<Tab>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [stats, setStats] = useState<{ users: number; reviews: number; inquiries: number; admins: number; latestUsers: UserRow[] } | null>(null)
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [reviews, setReviews] = useState<ReviewRow[]>([])
  const [inquiries, setInquiries] = useState<InquiryRow[]>([])
  const [components, setComponents] = useState<CompRow[]>([])
  const [logs, setLogs] = useState<LogRow[]>([])
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [series, setSeries] = useState<{ users: { label: string; value: number }[]; reviews: { label: string; value: number }[]; inquiries: { label: string; value: number }[] }>({ users: [], reviews: [], inquiries: [] })
  const [days, setDays] = useState(30)
  const [userQuery, setUserQuery] = useState('')
  const [compQuery, setCompQuery] = useState('')
  const [compForm, setCompForm] = useState<Partial<CompRow> | null>(null)

  const refresh = useCallback(async () => {
    const [s, u, r, i, c, l, a] = await Promise.all([
      call('/api/account/admin/stats'),
      call('/api/account/admin/users'),
      call('/api/admin/reviews'),
      call('/api/admin/inquiries'),
      call('/api/admin/components'),
      call('/api/admin/audit-logs'),
      call(`/api/admin/analytics?days=${days}`),
    ])
    setStats(s.stats); setUsers(u.users); setReviews(r.reviews); setInquiries(i.inquiries)
    setLoading(false)
    setComponents(c.components); setLogs(l.logs); setAnalytics(a.data)
    const merge = (rows: { _id: string; count: number }[] | undefined) => {
      const map = new Map((rows || []).map((r) => [r._id, r.count]))
      const out: { label: string; value: number }[] = []
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)
        out.push({ label: d.slice(5), value: map.get(d) || 0 })
      }
      return out
    }
    setSeries({ users: merge(a.data.users), reviews: merge(a.data.reviews), inquiries: merge(a.data.inquiries) })
    setAuthed(true)
  }, [days])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch resolves after mount
    refresh().catch(() => setAuthed(false))
  }, [refresh])

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await call('/api/account/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      await refresh()
    } catch (err) { setError(err instanceof Error ? err.message : 'Login failed') }
  }

  /* ---------- mutations ---------- */
  const patchReview = async (id: string, status: string) => {
    await call(`/api/admin/reviews/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    setReviews((rs) => rs.map((r) => r._id === id ? { ...r, status } : r))
  }
  const deleteReview = async (id: string) => {
    await call(`/api/admin/reviews/${id}`, { method: 'DELETE' })
    setReviews((rs) => rs.filter((r) => r._id !== id))
  }
  const patchInquiry = async (id: string, status: string) => {
    await call(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    setInquiries((is) => is.map((i) => i._id === id ? { ...i, status } : i))
  }
  const deleteInquiry = async (id: string) => {
    await call(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
    setInquiries((is) => is.filter((i) => i._id !== id))
  }
  const toggleRole = async (u: UserRow) => {
    const role = u.role === 'admin' ? 'user' : 'admin'
    await call(`/api/account/admin/users/${u._id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) })
    setUsers((us) => us.map((x) => x._id === u._id ? { ...x, role } : x))
  }
  const deleteUser = async (id: string) => {
    if (!window.confirm('Delete this user permanently?')) return
    await call(`/api/admin/users/${id}`, { method: 'DELETE' })
    setUsers((us) => us.filter((u) => u._id !== id))
  }
  const exportUsers = () => {
    const rows = [['name', 'email', 'role', 'createdAt', 'lastLoginAt'], ...users.map((u) => [u.name, u.email, u.role, u.createdAt, u.lastLoginAt || ''])]
    const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = 'users.csv'; a.click()
    URL.revokeObjectURL(a.href)
  }
  const saveComponent = async () => {
    if (!compForm) return
    const body = { componentId: compForm.componentId, name: compForm.name, category: compForm.category, summary: compForm.summary, previewFile: compForm.previewFile, featured: compForm.featured, premium: compForm.premium, status: compForm.status }
    if (compForm._id) await call(`/api/admin/components/${compForm._id}`, { method: 'PATCH', body: JSON.stringify(body) })
    else await call('/api/admin/components', { method: 'POST', body: JSON.stringify(body) })
    setCompForm(null); await refresh()
  }
  const deleteComponent = async (id: string) => {
    if (!window.confirm('Delete this component entry?')) return
    await call(`/api/admin/components/${id}`, { method: 'DELETE' })
    setComponents((cs) => cs.filter((c) => c._id !== id))
  }
  const toggleComp = async (c: CompRow, field: 'featured' | 'premium' | 'status') => {
    const value = field === 'status' ? (c.status === 'published' ? 'draft' : 'published') : !c[field]
    await call(`/api/admin/components/${c._id}`, { method: 'PATCH', body: JSON.stringify({ [field]: value }) })
    setComponents((cs) => cs.map((x) => x._id === c._id ? { ...x, [field]: value } : x))
  }

  const filteredUsers = useMemo(() => {
    const q = userQuery.toLowerCase()
    return users.filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.includes(q))
  }, [users, userQuery])
  const filteredComps = useMemo(() => {
    const q = compQuery.toLowerCase()
    return components.filter((c) => !q || c.name.toLowerCase().includes(q) || c.componentId.toLowerCase().includes(q) || c.category.toLowerCase().includes(q))
  }, [components, compQuery])

  const signOut = async () => { await call('/api/account/logout', { method: 'POST' }); setAuthed(false) }

  /* ---------- login ---------- */
  if (authed === null) return <div className="px-5 py-10 text-(--muted)"><p>Loading console…</p></div>
  if (!authed) {
    return (
      <section className="min-h-[60vh] py-10">
        <div className="mx-auto mt-[8vh] w-full max-w-[400px]">
          <BackHomeLink />
          <span className="mt-3.5 block text-[0.68rem] font-bold uppercase tracking-[0.12em] text-(--accent)">ADMIN CONSOLE</span>
          <h1 className="mt-2 text-2xl">Sign in</h1>
          <form onSubmit={login} className="mt-5 flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>Email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>Password</span><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} /></label>
            {error && <p className="text-[0.85rem] text-(--accent)">{error}</p>}
            <button className={btnPrimary} type="submit">Sign in</button>
          </form>
        </div>
      </section>
    )
  }

  /* ---------- chart data ---------- */
  const userSeries = series.users
  const reviewSeries = series.reviews
  const inquirySeries = series.inquiries
  const compCategories = (analytics?.components || []).map((c) => ({ label: c._id, value: c.count }))
  const kpis = [
    { label: 'Total users', value: stats?.users ?? 0, spark: userSeries.map((d) => d.value), icon: Users, delta: analytics ? `${analytics.totals.newUsers} new in ${days}d` : '' },
    { label: 'Active users', value: analytics?.totals.activeUsers ?? 0, spark: userSeries.map((d) => d.value), icon: Activity, delta: 'last login in period' },
    { label: 'New users', value: analytics?.totals.newUsers ?? 0, spark: userSeries.map((d) => d.value), icon: TrendingUp, delta: `last ${days} days` },
    { label: 'Components', value: components.length || '—', spark: compCategories.map((d) => d.value), icon: ComponentIcon, delta: `${(analytics?.components || []).length} categories` },
    { label: 'Reviews', value: stats?.reviews ?? 0, spark: reviewSeries.map((d) => d.value), icon: Star, delta: `last ${days} days` },
    { label: 'Inquiries', value: stats?.inquiries ?? 0, spark: inquirySeries.map((d) => d.value), icon: Inbox, delta: `last ${days} days` },
  ]

  /* ---------- render ---------- */
  return (
    <section className="min-h-screen">
      <div className="flex min-h-screen">
        {/* sidebar toggle (mobile) */}
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
          className="fixed top-3.5 left-3.5 z-50 grid h-9 w-9 place-items-center rounded-[10px] border border-(--line) bg-(--panel) text-(--text) cursor-pointer lg:hidden"
        >
          {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
        {/* sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-[232px] shrink-0 overflow-y-auto border-r border-(--line) bg-(--bg) px-3.5 pt-16 pb-5 transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:sticky lg:top-0 lg:h-screen lg:translate-x-0`}
        >
          <div className="mb-3 border-b border-(--line) px-2.5 pb-4 pt-0 font-extrabold text-[0.95rem]">
            Atellix<span className="text-(--accent)">UI</span>
            <small className="block text-[0.65rem] font-medium uppercase tracking-[0.14em] text-(--muted)">Admin console</small>
          </div>
          {NAV.map((group) => (
            <div key={group.group} className="mb-3.5">
              <small className="block px-2.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-(--muted)">{group.group}</small>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setTab(item.id); setSidebarOpen(false) }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 mb-0.5 text-[0.85rem] font-[inherit] cursor-pointer border-0 ${
                    tab === item.id ? 'bg-(--accent-soft) text-(--accent) font-semibold' : 'bg-transparent text-(--text) font-normal'
                  }`}
                >
                  <item.icon size={15} /> {item.label}
                </button>
              ))}
            </div>
          ))}
          <button type="button" onClick={signOut} className="mt-2.5 flex w-full items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-[0.85rem] text-(--muted) cursor-pointer font-[inherit]">
            <LogOut size={15} /> Sign out
          </button>
        </aside>
        {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-[35] bg-black/40 lg:hidden" />}

        {/* main */}
        <main className="min-w-0 flex-1 px-4 py-14 pb-15 lg:px-10">
          <BackHomeLink />
          {tab === 'overview' && (
            <>
              <header className="mb-6">
                <h1 className="m-0 text-[1.5rem]">Dashboard</h1>
                <p className="mt-1 text-[0.85rem] text-(--muted)">Platform overview · live data</p>
              </header>
              <div className="mb-7 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3.5">
                {kpis.map((k) => (
                  <div key={k.label} className={`${cardCls} p-4`} title={k.delta}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-(--muted)">{k.label}</span>
                      <k.icon size={15} className="text-(--accent)" />
                    </div>
                    <strong className="text-[1.55rem] tabular-nums">{k.value}</strong>
                    <div className="mt-1.5"><Sparkline data={k.spark} /></div>
                    <small className="text-[0.7rem] text-(--muted)">{k.delta}</small>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-3.5">
                <div className={`${cardCls} p-4.5`}>
                  <h3 className="mb-3 text-[0.95rem]">User growth · {days}d</h3>
                  <Bars data={userSeries} />
                </div>
                <div className={`${cardCls} p-4.5`}>
                  <h3 className="mb-3 text-[0.95rem]">Inquiries · {days}d</h3>
                  <Bars data={inquirySeries} color="#7c3aed" />
                </div>
                <div className={`${cardCls} p-4.5`}>
                  <h3 className="mb-3 text-[0.95rem]">Components by category</h3>
                  {compCategories.length ? <Donut segments={compCategories.slice(0, 6).map((c, i) => ({ label: c.label, value: c.value, color: ['#ea580c', '#7c3aed', '#0284c7', 'var(--success)', '#db2777', 'var(--warning)'][i % 6] }))} /> : <p className="text-(--muted)">No component data yet.</p>}
                </div>
                <div className={`${cardCls} p-4.5`}>
                  <h3 className="mb-3 text-[0.95rem]">Latest users</h3>
                  {stats?.latestUsers.slice(0, 5).map((u) => (
                    <div key={u._id} className="flex justify-between border-b border-(--line) py-1.5 text-[0.82rem]">
                      <span>{u.name}</span><span className="text-(--muted)">{u.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'analytics' && (
            <>
              <header className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
                <div><h1 className="m-0 text-[1.5rem]">Analytics</h1><p className="mt-1 text-[0.85rem] text-(--muted)">Real events from MongoDB — no fabricated metrics.</p></div>
                <div className="flex gap-1.5">
                  {[7, 30, 90, 365].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`rounded-full px-3 py-1 text-[0.75rem] cursor-pointer ${
                        days === d ? 'bg-[image:var(--brand-gradient)] text-white font-semibold' : 'border border-(--line) bg-(--panel) text-(--text)'
                      }`}
                    >{d}d</button>
                  ))}
                </div>
              </header>
              {[
                { title: 'Registrations', data: userSeries },
                { title: 'Reviews submitted', data: reviewSeries },
                { title: 'Contact inquiries', data: inquirySeries },
              ].map((s) => (
                <div key={s.title} className={`${cardCls} mb-3.5 p-4.5`}>
                  <h3 className="mb-3 text-[0.95rem]">{s.title}</h3>
                  <Bars data={s.data} />
                </div>
              ))}
              <p className="text-[0.78rem] text-(--muted)">Revenue, subscriptions, and sales analytics will appear here once billing is integrated — currently no payment data exists, so nothing is simulated.</p>
            </>
          )}

          {tab === 'users' && (
            <>
              <header className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                <h1 className="m-0 text-[1.5rem]">Users <span className="text-[0.85rem] font-normal text-(--muted)">({filteredUsers.length})</span></h1>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--muted)" />
                    <input value={userQuery} onChange={(e) => setUserQuery(e.target.value)} placeholder="Search name, email, role…" className={`${inputCls} w-60 pl-7.5`} />
                  </div>
                  <button className={`${btnSecondary} flex items-center gap-1.5`} onClick={exportUsers}><Download size={13} /> CSV</button>
                </div>
              </header>
              <div className={`${cardCls} overflow-x-auto`}>
                <table className="w-full border-collapse">
                  <thead><tr>{['User', 'Role', 'Joined', 'Last login', ''].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {loading && [0, 1, 2, 3, 4].map((i) => (
                      <tr key={`skel-${i}`}><td className={td} colSpan={5}><div className="skeleton" style={{ height: 16 }} /></td></tr>
                    ))}
                    {!loading && filteredUsers.map((u) => (
                      <tr key={u._id}>
                        <td className={td}><strong>{u.name}</strong><br /><small className="text-(--muted)">{u.email}</small></td>
                        <td className={td}><button className="rounded-full border border-(--line) bg-(--accent-soft) px-2.5 py-0.5 text-xs text-(--accent-strong) cursor-pointer border-0" onClick={() => toggleRole(u)} title="Click to toggle role">{u.role}</button></td>
                        <td className={td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className={td}>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}</td>
                        <td className={td}><button className={`${btnDanger} px-2.5 py-1 text-[0.72rem]`} onClick={() => deleteUser(u._id)}><Trash2 size={12} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!loading && filteredUsers.length === 0 && <p className="p-5 text-center text-(--muted)">No users match.</p>}
              </div>
            </>
          )}

          {tab === 'components' && (
            <>
              <header className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                <h1 className="m-0 text-[1.5rem]">Components <span className="text-[0.85rem] font-normal text-(--muted)">({filteredComps.length})</span></h1>
                <div className="flex gap-2">
                  <input value={compQuery} onChange={(e) => setCompQuery(e.target.value)} placeholder="Search components…" className={`${inputCls} w-55`} />
                  <button className={btnPrimary} onClick={() => setCompForm({ componentId: '', name: '', category: '', summary: '', status: 'published' })}>+ New</button>
                </div>
              </header>
              <div className={`${cardCls} overflow-x-auto`}>
                <table className="w-full border-collapse">
                  <thead><tr>{['Component', 'Category', 'Status', 'Featured', 'Premium', 'Downloads', ''].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {filteredComps.map((c) => (
                      <tr key={c._id}>
                        <td className={td}><strong>{c.name}</strong><br /><code className="text-[0.7rem] text-(--muted)">{c.componentId}</code></td>
                        <td className={td}>{c.category}</td>
                        <td className={td}><button className={`${badgeOutline} cursor-pointer border-0`} onClick={() => toggleComp(c, 'status')}>{c.status}</button></td>
                        <td className={td}><input type="checkbox" checked={c.featured} onChange={() => toggleComp(c, 'featured')} aria-label="Featured" /></td>
                        <td className={td}><input type="checkbox" checked={c.premium} onChange={() => toggleComp(c, 'premium')} aria-label="Premium" /></td>
                        <td className={td}>{c.downloads}</td>
                        <td className={td}>
                          <button className={`${btnSecondary} mr-1.5 px-2.5 py-1 text-[0.72rem]`} onClick={() => setCompForm(c)}>Edit</button>
                          <button className={`${btnDanger} px-2.5 py-1 text-[0.72rem]`} onClick={() => deleteComponent(c._id)}>×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredComps.length === 0 && <p className="p-5 text-center text-(--muted)">No components in DB yet — the site catalog lives in code; add entries here to track/market them.</p>}
              </div>
            </>
          )}

          {tab === 'reviews' && (
            <>
              <h1 className="mb-4 text-[1.5rem]">Review moderation</h1>
              <div className="grid gap-3">
                {reviews.map((r) => (
                  <div key={r._id} className={`${cardCls} flex flex-wrap items-center justify-between gap-3.5 p-4`}>
                    <div>
                      <strong>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</strong>{' '}
                      <span className="text-[0.8rem] text-(--muted)">{r.author?.name} · {new Date(r.createdAt).toLocaleDateString()}</span>
                      <p className="mt-1.5 text-[0.88rem]">{r.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={badgeOutline}>{r.status}</span>
                      {r.status !== 'approved' && <button className={`${btnPrimary} px-3 py-1 text-[0.75rem]`} onClick={() => patchReview(r._id, 'approved')}>Approve</button>}
                      {r.status !== 'rejected' && <button className={`${btnSecondary} px-3 py-1 text-[0.75rem]`} onClick={() => patchReview(r._id, 'rejected')}>Reject</button>}
                      <button className={`${btnDanger} px-3 py-1 text-[0.75rem]`} onClick={() => deleteReview(r._id)}>Delete</button>
                    </div>
                  </div>
                ))}
                {reviews.length === 0 && <p className="text-(--muted)">No reviews yet.</p>}
              </div>
            </>
          )}

          {tab === 'inquiries' && (
            <>
              <h1 className="mb-4 text-[1.5rem]">Inquiries</h1>
              <div className="grid gap-3">
                {inquiries.map((i) => (
                  <div key={i._id} className={`${cardCls} flex flex-wrap justify-between gap-3.5 p-4`}>
                    <div>
                      <strong>{i.name}</strong> <span className="text-[0.8rem] text-(--muted)">{i.email} · {i.projectType}</span>
                      <p className="mt-1.5 text-[0.88rem]">{i.message}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select value={i.status} onChange={(e) => patchInquiry(i._id, e.target.value)} aria-label="Inquiry status" className={inputCls}>
                        {['new', 'read', 'responded', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button className={`${btnDanger} px-3 py-1 text-[0.75rem]`} onClick={() => deleteInquiry(i._id)}>Delete</button>
                    </div>
                  </div>
                ))}
                {inquiries.length === 0 && <p className="text-(--muted)">No inquiries yet.</p>}
              </div>
            </>
          )}

          {tab === 'logs' && (
            <>
              <h1 className="mb-4 text-[1.5rem]">Activity logs</h1>
              <div className={`${cardCls} overflow-x-auto`}>
                <table className="w-full border-collapse">
                  <thead><tr>{['Time', 'Actor', 'Action', 'Target'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {logs.map((l) => (
                      <tr key={l._id}>
                        <td className={td}>{new Date(l.createdAt).toLocaleString()}</td>
                        <td className={td}>{l.actorEmail}</td>
                        <td className={td}><code className="text-[0.75rem]">{l.action}</code></td>
                        <td className={td}>{l.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {logs.length === 0 && <p className="p-5 text-center text-(--muted)">No admin activity logged yet — actions like component edits and user role changes appear here.</p>}
              </div>
            </>
          )}

          {tab === 'settings' && (
            <>
              <h1 className="mb-4 text-[1.5rem]">Settings</h1>
              <div className={`${cardCls} max-w-[560px] p-5`}>
                <h3 className="mb-2 text-base">Platform status</h3>
                <p className="text-[0.85rem] leading-[1.6] text-(--muted)">
                  API: <code>{API_URL}</code><br />
                  Database: {stats ? 'connected' : 'checking…'}<br />
                  Admins: {stats?.admins ?? '—'} · Users: {stats?.users ?? '—'}
                </p>
                <p className="mt-4 text-[0.8rem] text-(--muted)">
                  Payment gateways, email, API keys, and webhooks are configured via backend <code>.env</code> — secrets are never stored or displayed here.
                </p>
              </div>
            </>
          )}
        </main>
      </div>

      {/* component form modal */}
      {compForm && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={() => setCompForm(null)}>
          <div className={`${cardCls} w-full max-w-[460px] p-5.5`} onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4">{compForm._id ? 'Edit component' : 'New component'}</h3>
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>ID (slug)</span><input value={compForm.componentId || ''} disabled={!!compForm._id} onChange={(e) => setCompForm({ ...compForm, componentId: e.target.value })} placeholder="my-component" className={inputCls} /></label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>Name</span><input value={compForm.name || ''} onChange={(e) => setCompForm({ ...compForm, name: e.target.value })} className={inputCls} /></label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>Category</span><input value={compForm.category || ''} onChange={(e) => setCompForm({ ...compForm, category: e.target.value })} placeholder="Foundation" className={inputCls} /></label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>Summary</span><input value={compForm.summary || ''} onChange={(e) => setCompForm({ ...compForm, summary: e.target.value })} className={inputCls} /></label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-(--text)"><span>Preview file</span><input value={compForm.previewFile || ''} onChange={(e) => setCompForm({ ...compForm, previewFile: e.target.value })} placeholder="MyComponentPreview.tsx" className={inputCls} /></label>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 text-[0.85rem] text-(--text)"><input type="checkbox" checked={!!compForm.featured} onChange={(e) => setCompForm({ ...compForm, featured: e.target.checked })} /> Featured</label>
                <label className="flex items-center gap-1.5 text-[0.85rem] text-(--text)"><input type="checkbox" checked={!!compForm.premium} onChange={(e) => setCompForm({ ...compForm, premium: e.target.checked })} /> Premium</label>
              </div>
              <div className="flex justify-end gap-2.5">
                <button className={btnSecondary} onClick={() => setCompForm(null)}>Cancel</button>
                <button className={btnPrimary} onClick={saveComponent}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
