import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Bug, Mail, MessageSquareHeart, Send } from 'lucide-react'

const MAIL_TO = 'hello@atellixui.dev'

export default function ContactPage() {
  const [sent, setSent] = useState<'feedback' | 'issue' | null>(null)

  const submit = (kind: 'feedback' | 'issue') => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = kind === 'issue' ? '[Issue] AtellixUI' : '[Feedback] AtellixUI'
    const body = kind === 'issue'
      ? `What happened:\n\nSteps to reproduce:\n1. \n2. \n\nExpected:\n\nActual:\n\nPage/Component:\n`
      : `Your feedback:\n\n\n—\nName: ${data.get('name') || ''}\n`
    window.location.href = `mailto:${MAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(kind)
  }

  return (
    <section className="section-block docs-page">
      <div className="wrap">
        <a className="components-back-link" href="/" onClick={(event) => { event.preventDefault(); window.history.back() }}>← Back</a>
        <span className="eyebrow"><Mail size={13} aria-hidden="true" /> CONTACT</span>
        <h1>Talk to the people building AtellixUI.</h1>
        <p className="lead">Found a bug, have an idea, or just want to say hello — pick a channel below. Messages open in your email client.</p>

        <div className="contact-grid">
          <form className="contact-card" onSubmit={submit('feedback')}>
            <span className="contact-icon"><MessageSquareHeart size={18} /></span>
            <h2>Send feedback</h2>
            <p>Tell us what you love, what confuses you, or what component you wish existed.</p>
            <label className="contact-field"><span>Your name</span><input name="name" type="text" placeholder="Ada Lovelace" /></label>
            <label className="contact-field"><span>Message</span><textarea name="message" rows={4} placeholder="The accordion component is great, but…" required /></label>
            <button type="submit" className="btn"><Send size={14} aria-hidden="true" /> Send feedback</button>
            {sent === 'feedback' && <small className="contact-sent">Opening your email client…</small>}
          </form>

          <form className="contact-card" onSubmit={submit('issue')}>
            <span className="contact-icon"><Bug size={18} /></span>
            <h2>Report an issue</h2>
            <p>Something broken or looking wrong? Include the page, browser, and steps to reproduce.</p>
            <label className="contact-field"><span>What happened?</span><textarea name="issue" rows={4} placeholder="Describe the problem…" required /></label>
            <button type="submit" className="btn"><Send size={14} aria-hidden="true" /> Report issue</button>
            {sent === 'issue' && <small className="contact-sent">Opening your email client…</small>}
          </form>

          <div className="contact-card contact-card-static">
            <span className="contact-icon"><Mail size={18} /></span>
            <h2>Mail us</h2>
            <p>Prefer plain email? Reach the maintainer directly — we read everything.</p>
            <a className="contact-mail" href={`mailto:${MAIL_TO}`}>
              {MAIL_TO} <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <ul className="contact-meta">
              <li>Response time: usually within 48 hours</li>
              <li>Bug reports with repro steps get priority</li>
              <li>Component requests welcome — vote with your message</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
