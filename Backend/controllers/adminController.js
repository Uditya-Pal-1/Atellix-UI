import { Review } from '../models/Review.js'
import { Inquiry } from '../models/Inquiry.js'
import { User } from '../models/User.js'

export async function adminReviews(req, res, next) {
  try {
    const reviews = await Review.find().populate('author', 'name email').sort({ createdAt: -1 }).limit(100).lean()
    return res.json({ success: true, reviews })
  } catch (e) { return next(e) }
}

export async function adminSetReviewStatus(req, res, next) {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' })
    return res.json({ success: true, review })
  } catch (e) { return next(e) }
}

export async function adminDeleteReview(req, res, next) {
  try {
    await Review.findByIdAndDelete(req.params.id)
    return res.json({ success: true })
  } catch (e) { return next(e) }
}

export async function adminInquiries(req, res, next) {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(100).lean()
    return res.json({ success: true, inquiries })
  } catch (e) { return next(e) }
}

export async function adminSetInquiryStatus(req, res, next) {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found.' })
    return res.json({ success: true, inquiry })
  } catch (e) { return next(e) }
}

export async function adminDeleteInquiry(req, res, next) {
  try {
    await Inquiry.findByIdAndDelete(req.params.id)
    return res.json({ success: true })
  } catch (e) { return next(e) }
}

export async function adminDeleteUser(req, res, next) {
  try {
    if (req.params.id === String(req.user._id)) return res.status(400).json({ success: false, message: 'You cannot delete your own account.' })
    await User.findByIdAndDelete(req.params.id)
    return res.json({ success: true })
  } catch (e) { return next(e) }
}
