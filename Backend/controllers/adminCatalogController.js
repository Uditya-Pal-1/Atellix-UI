import { Component } from '../models/Component.js'
import { User } from '../models/User.js'
import { Review } from '../models/Review.js'
import { Inquiry } from '../models/Inquiry.js'
import { AuditLog } from '../models/AuditLog.js'
import { audit } from '../utils/audit.js'

const dayGroup = (field) => ({
  $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: field } }, count: { $sum: 1 } },
})
const daySort = { $sort: { _id: 1 } }

export async function listComponents(req, res, next) {
  try {
    const { q = '', category = '', status = '' } = req.query
    const filter = {}
    if (q) filter.$or = [{ name: { $regex: q, $options: 'i' } }, { componentId: { $regex: q, $options: 'i' } }]
    if (category) filter.category = category
    if (status) filter.status = status
    const components = await Component.find(filter).sort({ createdAt: -1 }).limit(200).lean()
    return res.json({ success: true, components })
  } catch (e) { return next(e) }
}

export async function createComponent(req, res, next) {
  try {
    const { componentId, name, category, summary, previewFile, featured, premium, status } = req.body || {}
    if (!componentId || !name || !category) return res.status(400).json({ success: false, message: 'componentId, name and category are required.' })
    const component = await Component.create({ componentId, name, category, summary, previewFile, featured, premium, status })
    audit(req, 'component.create', component.componentId)
    return res.status(201).json({ success: true, component })
  } catch (e) { return next(e) }
}

export async function updateComponent(req, res, next) {
  try {
    const allowed = ['name', 'category', 'summary', 'previewFile', 'featured', 'premium', 'status', 'downloads', 'views']
    const patch = {}
    for (const k of allowed) if (req.body?.[k] !== undefined) patch[k] = req.body[k]
    const component = await Component.findByIdAndUpdate(req.params.id, patch, { new: true })
    if (!component) return res.status(404).json({ success: false, message: 'Component not found.' })
    audit(req, 'component.update', component.componentId, patch)
    return res.json({ success: true, component })
  } catch (e) { return next(e) }
}

export async function deleteComponent(req, res, next) {
  try {
    const component = await Component.findByIdAndDelete(req.params.id)
    if (!component) return res.status(404).json({ success: false, message: 'Component not found.' })
    audit(req, 'component.delete', component.componentId)
    return res.json({ success: true })
  } catch (e) { return next(e) }
}

export async function analytics(req, res, next) {
  try {
    const days = Math.min(365, Math.max(7, parseInt(req.query.days, 10) || 30))
    const since = new Date(Date.now() - days * 864e5)
    const [users, reviews, inquiries, components] = await Promise.all([
      User.aggregate([{ $match: { createdAt: { $gte: since } } }, dayGroup('$createdAt'), daySort]),
      Review.aggregate([{ $match: { createdAt: { $gte: since } } }, dayGroup('$createdAt'), daySort]),
      Inquiry.aggregate([{ $match: { createdAt: { $gte: since } } }, dayGroup('$createdAt'), daySort]),
      Component.aggregate([{ $group: { _id: '$category', count: { $sum: 1 }, downloads: { $sum: '$downloads' } } }]),
    ])
    const [totalUsers, newUsers, activeUsers, admins] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: since } }),
      User.countDocuments({ lastLoginAt: { $gte: since } }),
      User.countDocuments({ role: 'admin' }),
    ])
    return res.json({ success: true, data: { users, reviews, inquiries, components, totals: { totalUsers, newUsers, activeUsers, admins } } })
  } catch (e) { return next(e) }
}

export async function auditLogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1)
    const [logs, total] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * 30).limit(30).lean(),
      AuditLog.countDocuments(),
    ])
    return res.json({ success: true, logs, total, page, pages: Math.ceil(total / 30) })
  } catch (e) { return next(e) }
}
