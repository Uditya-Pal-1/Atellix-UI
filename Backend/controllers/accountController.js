import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { Review } from '../models/Review.js'
import { Inquiry } from '../models/Inquiry.js'
import { getDbStatus } from '../utils/db.js'

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, role: user.role ?? 'user', savedProducts: user.savedProducts ?? [], createdAt: user.createdAt, jobRole: user.jobRole ?? '', linkedinUrl: user.linkedinUrl ?? '', githubUrl: user.githubUrl ?? '', twitterUrl: user.twitterUrl ?? '' })
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
})

function issueSession(user, res) {
  if (!process.env.JWT_SECRET) throw Object.assign(new Error('Account sign-in is not configured on this server.'), { statusCode: 503 })
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
  res.cookie('atellix_session', token, cookieOptions())
  return publicUser(user)
}

function requireDatabase(res) {
  if (!process.env.JWT_SECRET) {
    res.status(503).json({ success: false, message: 'Account sign-in is not configured on this server.' })
    return true
  }
  if (getDbStatus().connected) return false
  res.status(503).json({ success: false, message: 'Account service is offline until the API connects to MongoDB.' })
  return true
}

export async function register(req, res, next) {
  if (requireDatabase(res)) return
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : ''
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''
    const avatarUrl = typeof req.body.avatarUrl === 'string' ? req.body.avatarUrl.trim() : ''
    if (name.length < 2 || name.length > 80) return res.status(400).json({ success: false, message: 'Name must be 2–80 characters.' })
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) return res.status(400).json({ success: false, message: 'Enter a valid email address.' })
    if (password.length < 10 || password.length > 128) return res.status(400).json({ success: false, message: 'Password must be 10–128 characters.' })
    if (avatarUrl && (!/^https:\/\//i.test(avatarUrl) || avatarUrl.length > 500)) return res.status(400).json({ success: false, message: 'Profile photo must be an HTTPS URL under 500 characters.' })
    const passwordHash = await bcrypt.hash(password, 12)
    const admins = (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
    const role = admins.includes(email) ? 'admin' : 'user'
    const user = await User.create({ name, email, passwordHash, avatarUrl, role })
    return res.status(201).json({ success: true, user: issueSession(user, res) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
    return next(error)
  }
}

export async function login(req, res, next) {
  if (requireDatabase(res)) return
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''
    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect.' })
    }
    user.lastLoginAt = new Date()
    await user.save()
    return res.json({ success: true, user: issueSession(user, res) })
  } catch (error) {
    return next(error)
  }
}

export function logout(_req, res) {
  res.clearCookie('atellix_session', { ...cookieOptions(), maxAge: undefined })
  return res.json({ success: true })
}

export function currentUser(req, res) {
  return res.json({ success: true, user: publicUser(req.user) })
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access required.' })
  return next()
}

export async function adminStats(_req, res, next) {
  try {
    const [users, reviews, inquiries, admins] = await Promise.all([
      User.countDocuments(),
      Review.countDocuments(),
      Inquiry.countDocuments(),
      User.countDocuments({ role: 'admin' }),
    ])
    const latest = await User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt lastLoginAt')
    return res.json({ success: true, stats: { users, reviews, inquiries, admins, latestUsers: latest } })
  } catch (error) { return next(error) }
}

export async function adminUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1)
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20))
    const [users, total] = await Promise.all([
      User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('name email avatarUrl role createdAt lastLoginAt'),
      User.countDocuments(),
    ])
    return res.json({ success: true, users, total, page, pages: Math.ceil(total / limit) })
  } catch (error) { return next(error) }
}

export async function adminSetRole(req, res, next) {
  try {
    const { userId } = req.params
    const role = req.body?.role === 'admin' ? 'admin' : 'user'
    if (userId === String(req.user._id) && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'You cannot remove your own admin role.' })
    }
    const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('name email role')
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' })
    return res.json({ success: true, user })
  } catch (error) { return next(error) }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, avatarUrl, savedProducts, jobRole, linkedinUrl, githubUrl, twitterUrl } = req.body || {}
    const user = await User.findByIdAndUpdate(req.user._id, {
      ...(name ? { name: String(name).trim().slice(0, 80) } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl: String(avatarUrl).slice(0, 500) } : {}),
      ...(Array.isArray(savedProducts) ? { savedProducts: savedProducts.filter((x) => typeof x === 'string').slice(0, 20) } : {}),
      ...(jobRole !== undefined ? { jobRole: String(jobRole).trim().slice(0, 80) } : {}),
      ...(linkedinUrl !== undefined ? { linkedinUrl: String(linkedinUrl).trim().slice(0, 300) } : {}),
      ...(githubUrl !== undefined ? { githubUrl: String(githubUrl).trim().slice(0, 300) } : {}),
      ...(twitterUrl !== undefined ? { twitterUrl: String(twitterUrl).trim().slice(0, 300) } : {}),
    }, { new: true }).select('name email avatarUrl role savedProducts jobRole linkedinUrl githubUrl twitterUrl')
    return res.json({ success: true, user })
  } catch (e) { return next(e) }
}
