import { useState } from 'react'
import { CreditCard, Lock, ShoppingBag, Check } from 'lucide-react'

export default function PaymentPagePreview() {
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [state, setState] = useState<'idle' | 'processing' | 'success'>('idle')

  const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4)
    return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
  }
  const valid = number.replace(/\s/g, '').length === 16 && expiry.length === 7 && cvc.length === 3

  const pay = () => {
    if (!valid || state !== 'idle') return
    setState('processing')
    setTimeout(() => setState('success'), 1400)
  }

  return (
    <div className="demo-stack">
      <div className="demo-checkout">
        <div className="demo-checkout-head">
          <span className="demo-checkout-icon"><ShoppingBag size={16} /></span>
          <div><strong>Checkout</strong><small>AtellixUI Pro — annual</small></div>
          <b>$129.00</b>
        </div>
        <label className="demo-field">
          <span>Card number</span>
          <span className="demo-field-input"><CreditCard size={14} />
            <input
              value={number}
              onChange={(e) => setNumber(formatCard(e.target.value))}
              placeholder="4242 4242 4242 4242"
              inputMode="numeric"
              aria-label="Card number"
              style={{ flex: 1, background: 'none', border: 0, outline: 'none', font: 'inherit', color: 'inherit' }}
            />
          </span>
        </label>
        <div className="demo-field-row">
          <label className="demo-field"><span>Expiry</span>
            <input value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} placeholder="MM / YY" inputMode="numeric" aria-label="Expiry date" className="demo-field-input" style={{ width: '100%', background: 'none', border: 0, outline: 'none', font: 'inherit', color: 'inherit' }} />
          </label>
          <label className="demo-field"><span>CVC</span>
            <input value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="CVC" inputMode="numeric" type="password" aria-label="CVC" className="demo-field-input" style={{ width: '100%', background: 'none', border: 0, outline: 'none', font: 'inherit', color: 'inherit' }} />
          </label>
        </div>
        <button
          type="button"
          className="demo-button demo-button-primary demo-checkout-pay"
          onClick={pay}
          disabled={!valid || state !== 'idle'}
          style={{ opacity: valid ? 1 : 0.55, cursor: valid ? 'pointer' : 'not-allowed' }}
        >
          {state === 'success' ? <><Check size={13} /> Payment successful</> : state === 'processing' ? 'Processing…' : <><Lock size={13} /> Pay $129.00</>}
        </button>
        {!valid && <small className="demo-hint">Enter a 16-digit card, expiry, and CVC to enable payment</small>}
      </div>
    </div>
  )
}
