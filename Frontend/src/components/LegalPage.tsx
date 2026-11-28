import BackHomeLink from './BackHomeLink'

interface Section { heading: string; body: string[] }

const LAST_UPDATED = 'November 28, 2026'

const PRIVACY: { title: string; intro: string; sections: Section[] } = {
  title: 'Privacy Policy',
  intro: 'AtellixUI ("we", "us") operates the AtellixUI website, component registry, and related services. This policy explains what data we collect, why, and the choices you have.',
  sections: [
    { heading: 'Information we collect', body: [
      'Account data: name, email address, password (stored as a bcrypt hash — we never see or store plaintext passwords), avatar URL, and optional profile details you choose to add (job role, LinkedIn, GitHub, Twitter URLs).',
      'Usage data: pages visited, component previews viewed, source copies, and approximate interaction events used to improve the library.',
      'Transaction data: purchase records, order totals, and license keys. Payment card details are handled entirely by our payment processor — we never receive or store full card numbers.',
      'Communications: messages you send through the contact or inquiry forms.',
    ] },
    { heading: 'How we use your information', body: [
      'To provide and maintain the service: authentication, license delivery, order history, and profile features.',
      'To communicate with you: order confirmations, receipts, security notices, and responses to inquiries.',
      'To improve the product: aggregated, anonymized usage analytics (which components are viewed and copied).',
      'To enforce our Terms of Service and prevent fraud or abuse.',
    ] },
    { heading: 'Cookies', body: [
      'We use a single essential session cookie (atellix_session) to keep you signed in. It is HttpOnly and expires with your session. We do not use advertising or third-party tracking cookies.',
    ] },
    { heading: 'Data sharing', body: [
      'We do not sell your personal data. We share data only with processors required to run the service (hosting, database, payment processing, email delivery) under contractual confidentiality obligations, or when required by law.',
    ] },
    { heading: 'Data retention & security', body: [
      'Account data is retained while your account is active. Order and license records are retained as required for tax, accounting, and license-verification purposes. Data is encrypted in transit (TLS) and at rest by our infrastructure providers.',
    ] },
    { heading: 'Your rights', body: [
      'You can access, correct, or delete your account data at any time from your account page — including a full data export. To delete your account entirely, contact us and we will remove your personal data within 30 days, except records we must keep by law.',
    ] },
    { heading: 'Children', body: [
      'The service is not directed at children under 13, and we do not knowingly collect their data.',
    ] },
    { heading: 'Changes & contact', body: [
      'We will post any changes to this policy on this page with an updated date. Questions? Reach us through the contact page.',
    ] },
  ],
}

const TERMS: { title: string; intro: string; sections: Section[] } = {
  title: 'Terms of Service',
  intro: 'These terms govern your access to and use of AtellixUI, including the website, component library, documentation, and any licenses you purchase.',
  sections: [
    { heading: 'The service', body: [
      'AtellixUI provides React/TypeScript UI components, documentation, themes, and related tools. The component catalog, previews, and documentation are provided for evaluation and development use.',
    ] },
    { heading: 'Accounts', body: [
      'You must provide accurate registration information and keep your credentials confidential. You are responsible for all activity under your account. We may suspend accounts that violate these terms.',
    ] },
    { heading: 'Licenses & purchases', body: [
      'Paid licenses (Pro, Team) grant you a non-exclusive, non-transferable right to use the licensed components in your own projects, including commercial projects, subject to your plan tier. Team licenses cover the seats specified at purchase.',
      'Licenses are keyed to your account and delivered as license keys after payment verification. Do not share license keys publicly.',
      'Component source code accessed through the site or CLI is provided under the license terms of your plan; free components are provided for evaluation and personal/commercial use as documented.',
    ] },
    { heading: 'Acceptable use', body: [
      'You may not: scrape or bulk-download the registry for redistribution; resell or sublicense components outside your license; attempt to bypass authentication or rate limits; submit unlawful, infringing, or abusive content (including reviews and inquiries); or use the service to build a competing component registry.',
    ] },
    { heading: 'Intellectual property', body: [
      'The AtellixUI name, logo, site design, documentation, and original component code are our property. Components you install become part of your codebase under your license. You retain ownership of your own projects.',
    ] },
    { heading: 'Disclaimers', body: [
      'The service is provided "as is" without warranties of any kind. We do not guarantee uninterrupted availability. Preview components may change between versions.',
    ] },
    { heading: 'Limitation of liability', body: [
      'To the maximum extent permitted by law, our total liability for any claim arising from the service is limited to the amount you paid us in the 12 months preceding the claim.',
    ] },
    { heading: 'Termination', body: [
      'You may stop using the service at any time. We may terminate or suspend access for violations of these terms. Sections on licenses, liability, and intellectual property survive termination.',
    ] },
    { heading: 'Governing law & changes', body: [
      'These terms are governed by the laws of India. We may update these terms; continued use after changes constitutes acceptance. Material changes will be announced on this page.',
    ] },
  ],
}

const REFUND: { title: string; intro: string; sections: Section[] } = {
  title: 'Refund Policy',
  intro: 'All sales of AtellixUI licenses are final. Because our products are digital goods delivered instantly, all purchases are strictly non-refundable.',
  sections: [
    { heading: 'No refunds — all sales final', body: [
      'By completing a purchase you acknowledge that AtellixUI licenses are digital products delivered immediately upon payment verification. Once a license key has been issued to your account, the transaction is final.',
      'We do not offer refunds, credits, or exchanges for any reason, including but not limited to: change of mind, unused licenses, dissatisfaction with features, inability to integrate the components into your project, or purchase made in error.',
      'This policy applies to all license tiers (Pro, Team, and any future plans) and all purchase channels.',
    ] },
    { heading: 'Before you buy', body: [
      'We strongly recommend reviewing the free component previews, documentation, and live playground before purchasing. Every component is demonstrated interactively on the site so you can verify it meets your needs prior to purchase.',
      'If you have questions about whether a license fits your project, contact us through the contact page before buying — we are happy to advise.',
    ] },
    { heading: 'Exceptions', body: [
      'The only circumstance in which we may consider a remedy is a verifiable technical failure on our side — for example, a license key that was issued but cannot be validated due to a server error on our end. In that case we will repair or reissue the license at no cost rather than refund.',
      'Suspected fraud, chargeback abuse, or violation of the Terms of Service voids any remedy consideration and may result in license revocation and account termination.',
    ] },
    { heading: 'Chargebacks', body: [
      'Initiating a chargeback or payment dispute without first contacting us is a violation of these Terms. Chargebacks filed in bad faith may result in immediate license revocation, account suspension, and pursuit of the disputed amount plus fees.',
      'If you believe you were charged incorrectly, contact us first — billing errors are corrected promptly.',
    ] },
    { heading: 'Subscription & plan changes', body: [
      'If we introduce recurring subscription plans in future, cancellation will stop future billing but will not refund the current billing period unless required by applicable law.',
    ] },
    { heading: 'Changes to this policy', body: [
      'We may update this policy; the version on this page with the latest date always applies. Changes are not retroactive to completed purchases.',
    ] },
  ],
}

const PAGES: Record<string, { title: string; intro: string; sections: Section[] }> = {
  privacy: PRIVACY,
  terms: TERMS,
  refund: REFUND,
}

export default function LegalPage({ kind }: { kind: 'privacy' | 'terms' | 'refund' }) {
  const doc = PAGES[kind]
  return (
    <section className="section-block legal-page">
      <div className="wrap">
        <BackHomeLink />
        <span className="eyebrow">LEGAL</span>
        <h1>{doc.title}</h1>
        <p className="lead">{doc.intro}</p>
        <p className="legal-updated">Last updated: {LAST_UPDATED}</p>
        {doc.sections.map((s) => (
          <div key={s.heading} className="legal-section">
            <h3>{s.heading}</h3>
            {s.body.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        ))}
        <nav className="legal-nav" aria-label="Legal documents">
          {Object.entries(PAGES).map(([k, p]) => (
            <a key={k} href={`/${k}`}>{p.title}</a>
          ))}
        </nav>
      </div>
    </section>
  )
}
