import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, CreditCard, Download, Heart, Package, User as UserIcon } from 'lucide-react'
import BackHomeLink from './BackHomeLink'

import { apiCall } from '../lib/api'
const call = apiCall

interface User { name: string; email: string; avatarUrl: string; role: string; createdAt?: string; savedProducts?: string[]; jobRole?: string; linkedinUrl?: string; githubUrl?: string; twitterUrl?: string }
interface OrderRow { _id: string; items: { productId?: string; name: string; price: number; licenseKey?: string; tier?: string }[]; total: number; status: string; paymentStatus?: string; createdAt: string }
interface Product { id: string; name: string; price: number; tier?: string; components?: string; description?: string }

const STATUS_STYLE: Record<string, { bg: string; fg: string }> = {
  completed: { bg: 'bg-[var(--success)]/15', fg: 'text-[var(--success)]' },
  pending: { bg: 'bg-[var(--warning)]/15', fg: 'text-[var(--warning)]' },
  refunded: { bg: 'bg-[var(--danger)]/15', fg: 'text-[var(--danger)]' },
}

const cardClass = 'rounded-2xl border border-(--line) bg-(--panel)'
const btnPrimary = 'inline-flex items-center justify-center gap-1 rounded-full bg-[image:var(--brand-gradient)] px-4 py-2 text-sm font-semibold text-white transition-[transform,border-color,background,filter] duration-150 hover:-translate-y-px hover:brightness-105'
const btnSecondary = 'inline-flex items-center justify-center gap-1 rounded-full border border-(--line) bg-(--panel) px-4 py-2 text-sm font-semibold text-(--text) transition-[transform,border-color,background] duration-150 hover:-translate-y-px hover:border-(--accent) hover:bg-(--accent-soft)'
const badgeBase = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold'
const fieldClass = 'flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--muted)'
const inputClass = 'rounded-xl border border-(--line) bg-(--panel) px-3 py-2.5 text-sm text-(--text)'
const eyebrowClass = 'mb-2.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-(--accent)'

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null)
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('')
  const [jobRole, setJobRole] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [github, setGithub] = useState('')
  const [twitter, setTwitter] = useState('')
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const [buying, setBuying] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<OrderRow | null>(null)

  const load = useCallback(async () => {
    try {
      const me = await call('/api/account/me')
      setUser(me.user); setName(me.user.name); setAvatar(me.user.avatarUrl || '')
      setJobRole(me.user.jobRole || ''); setLinkedin(me.user.linkedinUrl || '')
      setGithub(me.user.githubUrl || ''); setTwitter(me.user.twitterUrl || '')
    } catch { setUser(null); return }
    const [o, p] = await Promise.allSettled([call('/api/orders/mine'), call('/api/orders/products')])
    if (o.status === 'fulfilled') setOrders(o.value.orders)
    if (p.status === 'fulfilled') setProducts(p.value.products)
    setLoadingOrders(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch resolves after mount
    load()
  }, [load])

  if (user === null) {
    return (
      <section className="w-full py-16 md:py-24"><div className="mx-auto w-full max-w-[420px] px-4 pt-[8vh] text-center sm:px-6">
        <UserIcon size={36} className="mb-2.5 text-(--accent)" />
        <span className={eyebrowClass}>ACCOUNT</span><h1>Sign in required</h1>
        <p className="mx-auto mb-0 max-w-[640px] text-(--muted)">Sign in to manage your profile, licenses, and purchases.</p>
        <div className="mt-4 flex justify-center gap-2.5">
          <a className={btnPrimary} href="/login">Sign in</a>
          <a className={btnSecondary} href="/register">Create account</a>
        </div>
      </div></section>
    )
  }

  const totalSpent = orders.filter((o) => o.status === 'completed').reduce((s, o) => s + o.total, 0)

  const save = async () => {
    setMsg(null)
    if (!name.trim()) { setMsg({ text: 'Name cannot be empty.', ok: false }); return }
    try {
      const r = await call('/api/account/me', { method: 'PATCH', body: JSON.stringify({ name: name.trim(), avatarUrl: avatar.trim(), jobRole: jobRole.trim(), linkedinUrl: linkedin.trim(), githubUrl: github.trim(), twitterUrl: twitter.trim() }) })
      setUser(r.user); setMsg({ text: 'Profile updated.', ok: true })
    } catch (e) { setMsg({ text: e instanceof Error ? e.message : 'Save failed', ok: false }) }
  }

  const buy = async (productId: string) => {
    setBuying(productId); setMsg(null)
    try {
      const r = await call('/api/orders/razorpay/create', { method: 'POST', body: JSON.stringify({ productId }) })
      await openRazorpayCheckout(r)
      load()
    } catch (e) { setMsg({ text: e instanceof Error ? e.message : 'Purchase failed', ok: false }) }
    finally { setBuying(null) }
  }

  const openRazorpayCheckout = (r: { razorpayOrderId: string; amount: number; currency: string; keyId: string; orderId: string }) => new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => {
      const options = {
        key: r.keyId,
        amount: r.amount,
        currency: r.currency,
        name: 'AtellixUI',
        description: 'License purchase',
        order_id: r.razorpayOrderId,
        prefill: { email: user?.email, name: user?.name },
        theme: { color: '#ff8a3d' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const v = await call('/api/orders/razorpay/verify', { method: 'POST', body: JSON.stringify(response) })
            setReceipt(v.order)
            setMsg({ text: 'Payment verified — license added to your collection.', ok: true })
            resolve()
          } catch (e) { reject(e) }
        },
        modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
      }
      // @ts-expect-error Razorpay global
      new window.Razorpay(options).open()
    }
    script.onerror = () => reject(new Error('Could not load payment gateway'))
    document.body.appendChild(script)
  })

  const toggleSave = async (productId: string) => {
    if (!user) return
    const saved = user.savedProducts || []
    const next = saved.includes(productId) ? saved.filter((x) => x !== productId) : [...saved, productId]
    setUser({ ...user, savedProducts: next })
    try {
      await call('/api/account/me', { method: 'PATCH', body: JSON.stringify({ savedProducts: next }) })
    } catch { setUser(user) }
  }

  const signOut = async () => {
    try { await call('/api/account/logout', { method: 'POST' }) } catch { /* ignore */ }
    window.location.href = '/'
  }

  const downloadReceipt = (o: OrderRow) => {
    const lines = [
      'ATELLIXUI — ORDER RECEIPT',
      `Order #${o._id.slice(-8).toUpperCase()}`,
      `Date: ${new Date(o.createdAt).toLocaleString()}`,
      `Customer: ${user.name} <${user.email}>`,
      '--------------------------------',
      ...o.items.map((i) => `${i.name}  $${i.price}`),
      '--------------------------------',
      `Total: $${o.total}`,
      `Status: ${o.status}`,
      '',
      'Thank you for using AtellixUI.',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `atellixui-receipt-${o._id.slice(-8)}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const thClass = 'border-b border-(--line) px-2 py-2.5 text-left text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-(--muted) whitespace-nowrap'
  const tdClass = 'border-b border-(--line) px-2 py-3 align-middle text-[0.85rem]'

  return (
    <section className="w-full py-16 md:py-24"><div className="mx-auto w-full max-w-[860px] px-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <BackHomeLink />
          <span className={eyebrowClass}>MY ACCOUNT</span>
          <h1 className="mb-1">{user.name}</h1>
          <p className="m-0 text-[0.85rem] text-(--muted)">{user.email} · {user.role === 'admin' ? 'Administrator' : 'Member'}</p>
        </div>
        <button className={btnSecondary} onClick={signOut}>Sign out</button>
      </div>

      {/* stats */}
      <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        {[
          { icon: Package, label: 'Orders', value: orders.length },
          { icon: CreditCard, label: 'Total spent', value: `$${totalSpent}` },
          { icon: CheckCircle2, label: 'Active licenses', value: orders.filter((o) => o.status === 'completed').length },
        ].map((s) => (
          <div key={s.label} className={`${cardClass} flex items-center gap-3 px-[18px] py-[14px]`}>
            <s.icon size={20} className="text-(--accent)" />
            <div><strong className="block text-[1.2rem] leading-[1.1]">{s.value}</strong><small className="text-[0.72rem] text-(--muted)">{s.label}</small></div>
          </div>
        ))}
      </div>

      {msg && (
        <p role="status" className={`mt-3.5 rounded-[10px] px-3.5 py-2.5 text-[0.85rem] ${msg.ok ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--danger)]/10 text-[var(--danger)]'}`}>{msg.text}</p>
      )}

      {/* profile */}
      <div className={`${cardClass} mt-4 p-[22px]`}>
        <h3 className="mb-4 flex items-center gap-2"><UserIcon size={16} /> Profile</h3>
        <div className="mb-4 flex items-center gap-4">
          {avatar ? <img src={avatar} alt="" className="size-[60px] rounded-full border-2 border-(--line) object-cover" /> : <span className="grid size-[60px] place-items-center rounded-full bg-[image:var(--brand-gradient)] text-[1.3rem] font-extrabold text-white">{user.name[0]}</span>}
          <div>
            <strong className="text-[1.05rem]">{user.name}</strong>
            {user.jobRole && <span className={`${badgeBase} ml-2 border border-(--line) text-[0.7rem] text-(--muted)`}>{user.jobRole}</span>}<br />
            <small className="text-(--muted)">Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '—'}</small>
            {(user.linkedinUrl || user.githubUrl || user.twitterUrl) && (
              <div className="mt-2 flex gap-2.5">
                {user.linkedinUrl && <a href={user.linkedinUrl} target="_blank" rel="noreferrer" className="text-[0.78rem] text-(--accent)">LinkedIn ↗</a>}
                {user.githubUrl && <a href={user.githubUrl} target="_blank" rel="noreferrer" className="text-[0.78rem] text-(--accent)">GitHub ↗</a>}
                {user.twitterUrl && <a href={user.twitterUrl} target="_blank" rel="noreferrer" className="text-[0.78rem] text-(--accent)">Twitter ↗</a>}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
          <label className={fieldClass}><span>Display name</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={inputClass} /></label>
          <label className={fieldClass}><span>Job role <em className="not-italic">(optional)</em></span>
            <select value={jobRole} onChange={(e) => setJobRole(e.target.value)} className={inputClass}>
              <option value="">Select role…</option>
              {['Frontend Developer', 'Backend Developer', 'Full-stack Developer', 'UI/UX Designer', 'Product Manager', 'Engineering Manager', 'Student', 'Other'].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
          <label className={fieldClass}><span>Avatar URL</span><input value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://…/photo.jpg" className={inputClass} /></label>
          <label className={fieldClass}><span>LinkedIn URL</span><input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/you" inputMode="url" className={inputClass} /></label>
          <label className={fieldClass}><span>GitHub URL</span><input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="https://github.com/you" inputMode="url" className={inputClass} /></label>
          <label className={fieldClass}><span>Twitter / X URL</span><input value={twitter} onChange={(e) => setTwitter(e.target.value)} placeholder="https://x.com/you" inputMode="url" className={inputClass} /></label>
        </div>
        <div className="mt-3.5 flex flex-wrap gap-2.5">
          <button className={btnPrimary} onClick={save}>Save changes</button>
          <button className={btnSecondary} onClick={() => {
            const data = { profile: user, orders, exportedAt: new Date().toISOString() }
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'atellixui-my-data.json'; a.click(); URL.revokeObjectURL(a.href)
            setMsg({ text: 'Your data export downloaded.', ok: true })
          }}>Download my data</button>
        </div>
      </div>

      {/* my collection — verified licenses */}
      {orders.some((o) => o.paymentStatus === 'verified' || o.status === 'completed') && (
        <div className={`${cardClass} mt-4 p-[22px]`}>
          <h3 className="mb-1.5">My collection</h3>
          <p className="mb-3.5 text-[0.82rem] text-(--muted)">Verified licenses linked to your account — your purchased components live here.</p>
          <div className="grid gap-2.5">
            {orders.filter((o) => o.status === 'completed').flatMap((o) => o.items.map((item, idx) => ({ order: o, item, idx }))).map(({ order, item, idx }) => (
              <div key={`${order._id}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color-mix(in_srgb,var(--accent)_40%,var(--line))] bg-(--accent-soft) px-4 py-3.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{item.name}</strong>
                    {item.tier && <span className={`${badgeBase} bg-(--accent-soft) text-(--accent) text-[0.65rem] uppercase`}>{item.tier}</span>}
                    <span className={`${badgeBase} ${STATUS_STYLE.completed.bg} ${STATUS_STYLE.completed.fg}`}>Payment verified</span>
                  </div>
                  {item.licenseKey && (
                    <code className="mt-1.5 inline-block rounded-md border border-(--line) bg-(--panel) px-2 py-[3px] text-[0.78rem]">{item.licenseKey}</code>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {item.licenseKey && (
                    <button className={`${btnSecondary} px-3 py-1 text-[0.75rem]`} onClick={() => { navigator.clipboard?.writeText(item.licenseKey || ''); setMsg({ text: 'License key copied.', ok: true }) }}>Copy key</button>
                  )}
                  <button className={`${btnSecondary} px-3 py-1 text-[0.75rem]`} onClick={() => downloadReceipt(order)}>Receipt</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* licenses */}
      <div className={`${cardClass} mt-4 p-[22px]`}>
        <h3 className="mb-1.5">Licenses</h3>
        <p className="mb-3.5 text-[0.82rem] text-(--muted)">One-time purchases — yours forever, all updates included.</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
          {products.map((p) => {
            const owned = orders.some((o) => o.status === 'completed' && o.items.some((i) => i.name === p.name))
            const saved = (user.savedProducts || []).includes(p.id)
            return (
              <div key={p.id} className={`relative flex flex-col gap-2 rounded-[14px] border p-4 ${saved ? 'border-(--accent)' : 'border-(--line)'}`}>
                <button
                  type="button"
                  onClick={() => toggleSave(p.id)}
                  aria-label={saved ? 'Remove from saved' : 'Save for later'}
                  aria-pressed={saved}
                  className={`absolute right-2.5 top-2.5 grid cursor-pointer place-items-center border-0 bg-transparent p-1 ${saved ? 'text-(--accent)' : 'text-(--muted)'}`}
                >
                  <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
                </button>
                <strong>{p.name}</strong>
                <span className="text-[0.8rem] text-(--muted)">{p.components || p.description || 'Commercial license for the full component library.'}</span>
                <div className="mt-auto flex items-center justify-between">
                  <strong className="text-[1.1rem]">${p.price}</strong>
                  {owned
                    ? <span className={`${badgeBase} ${STATUS_STYLE.completed.bg} ${STATUS_STYLE.completed.fg}`}>Owned</span>
                    : <button className={btnPrimary} disabled={buying === p.id} onClick={() => buy(p.id)}>{buying === p.id ? 'Processing…' : 'Buy now'}</button>}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* saved for later */}
      {(user.savedProducts || []).length > 0 && (
        <div className={`${cardClass} mt-4 p-[22px]`}>
          <h3 className="mb-1.5 flex items-center gap-2"><Heart size={16} /> Saved for later</h3>
          <p className="mb-3.5 text-[0.82rem] text-(--muted)">Items you liked — pick them up whenever you're ready.</p>
          <div className="grid gap-2.5">
            {products.filter((p) => (user.savedProducts || []).includes(p.id)).map((p) => {
              const owned = orders.some((o) => o.status === 'completed' && o.items.some((i) => i.name === p.name))
              return (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--line) px-3.5 py-3">
                  <div><strong>{p.name}</strong><br /><small className="text-(--muted)">${p.price} one-time</small></div>
                  <div className="flex items-center gap-2">
                    <button className={`${btnSecondary} px-2.5 py-1 text-[0.75rem]`} onClick={() => toggleSave(p.id)}>Remove</button>
                    {!owned && <button className={`${btnPrimary} px-3.5 py-1 text-[0.75rem]`} disabled={buying === p.id} onClick={() => buy(p.id)}>{buying === p.id ? 'Processing…' : 'Buy now'}</button>}
                    {owned && <span className={`${badgeBase} ${STATUS_STYLE.completed.bg} ${STATUS_STYLE.completed.fg}`}>Owned</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* orders */}
      <div className={`${cardClass} mt-4 mb-10 overflow-x-auto p-[22px]`}>
        <h3 className="mb-3">Order history</h3>
        {loadingOrders ? (
          <div aria-busy="true" aria-label="Loading orders">
            {[0, 1, 2].map((i) => <div key={i} className="skeleton-row"><div className="skeleton" style={{ height: 14 }} /><div className="skeleton" style={{ height: 14 }} /><div className="skeleton" style={{ height: 14, maxWidth: 80 }} /></div>)}
          </div>
        ) : orders.length === 0 ? (
          <p className="py-3 text-(--muted)">No orders yet — your purchases will appear here.</p>
        ) : (
          <table className="w-full border-collapse">
            <thead><tr>{['Order', 'Items', 'Total', 'Status', 'Date', ''].map((h) => <th key={h} className={thClass}>{h}</th>)}</tr></thead>
            <tbody>
              {orders.map((o) => {
                const st = STATUS_STYLE[o.status] || STATUS_STYLE.pending
                return (
                  <tr key={o._id}>
                    <td className={tdClass}><code className="text-[0.75rem]">#{o._id.slice(-6).toUpperCase()}</code></td>
                    <td className={tdClass}>{o.items.map((i) => i.name).join(', ')}</td>
                    <td className={tdClass}><strong>${o.total}</strong></td>
                    <td className={tdClass}><span className={`${badgeBase} ${st.bg} ${st.fg} capitalize`}>{o.status}</span></td>
                    <td className={tdClass}>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className={tdClass}><button className={`${btnSecondary} inline-flex items-center gap-1 px-2.5 py-1 text-[0.72rem]`} onClick={() => downloadReceipt(o)}><Download size={12} /> Receipt</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* receipt modal */}
      {receipt && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={() => setReceipt(null)}>
          <div className={`${cardClass} w-full max-w-[400px] p-[26px] text-center`} onClick={(e) => e.stopPropagation()}>
            <CheckCircle2 size={44} className="mb-2.5 text-[var(--success)]" />
            <h3 className="mb-1">You're all set!</h3>
            <p className="mb-3.5 text-[0.85rem] text-(--muted)">
              Order <code>#{receipt._id.slice(-6).toUpperCase()}</code> · ${receipt.total} · {receipt.items.map((i) => i.name).join(', ')}
            </p>
            <div className="flex justify-center gap-2.5">
              <button className={btnSecondary} onClick={() => downloadReceipt(receipt)}><Download size={13} className="mr-1" /> Receipt</button>
              <button className={btnPrimary} onClick={() => setReceipt(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div></section>
  )
}
