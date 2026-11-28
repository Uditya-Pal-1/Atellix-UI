import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { sendMail, mailConfigured } from '../utils/mailer.js'

export async function forgotPassword(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const user = email ? await User.findOne({ email }).select('+resetToken +resetExpires') : null
    // Always respond the same to avoid user enumeration
    if (user) {
      const token = crypto.randomBytes(32).toString('hex')
      user.resetToken = token
      user.resetExpires = new Date(Date.now() + 60 * 60 * 1000)
      await user.save()
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
      const link = `${clientUrl}/reset-password?token=${token}`
      if (mailConfigured()) {
        await sendMail({
          to: user.email,
          subject: 'Reset your AtellixUI password',
          html: `<p>Hi ${user.name || 'there'},</p><p>Click to reset your password (link valid for 1 hour):</p><p><a href="${link}">${link}</a></p><p>If you didn't request this, ignore this email.</p>`,
        })
      } else {
        // Dev mode: log link so the flow is testable without SMTP
        console.log(`[DEV] Password reset link for ${user.email}: ${link}`)
      }
    }
    return res.json({ success: true, message: 'If that email exists, a reset link is on its way.' })
  } catch (e) { return next(e) }
}

export async function resetPassword(req, res, next) {
  try {
    const token = String(req.body?.token || '')
    const password = String(req.body?.password || '')
    if (password.length < 10) return res.status(400).json({ success: false, message: 'Password must be at least 10 characters.' })
    const user = await User.findOne({ resetToken: token, resetExpires: { $gt: new Date() } }).select('+resetToken +resetExpires')
    if (!user) return res.status(400).json({ success: false, message: 'Reset link is invalid or expired.' })
    user.passwordHash = await bcrypt.hash(password, 12)
    user.resetToken = null
    user.resetExpires = null
    await user.save()
    return res.json({ success: true, message: 'Password updated. You can sign in now.' })
  } catch (e) { return next(e) }
}
