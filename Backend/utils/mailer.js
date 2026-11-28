import nodemailer from 'nodemailer'

const host = process.env.SMTP_HOST || process.env.MAILTRAP_HOST
const port = Number(process.env.SMTP_PORT || process.env.MAILTRAP_PORT || 587)
const user = process.env.SMTP_USER || process.env.MAILTRAP_USERNAME
const pass = process.env.SMTP_PASS || process.env.MAILTRAP_PASSWORD
const from = process.env.SMTP_FROM || process.env.MAILTRAP_SENDEREMAIL || user

let transporter = null
if (host && user && pass) {
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })
}

export function mailConfigured() { return !!transporter }

export async function sendMail({ to, subject, html }) {
  if (!transporter) return { sent: false, reason: 'SMTP not configured' }
  await transporter.sendMail({ from, to, subject, html })
  return { sent: true }
}
