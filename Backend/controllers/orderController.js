import crypto from 'node:crypto'
import { Order } from '../models/Order.js'

export const PRODUCTS = {
  'pro-license': { name: 'AtellixUI Pro License', price: 129, tier: 'pro', components: 'All premium components + priority support' },
  'team-license': { name: 'AtellixUI Team License', price: 499, tier: 'team', components: 'Everything in Pro + team seats + SSO' },
}

const licenseKey = () => 'ATX-' + crypto.randomBytes(4).toString('hex').toUpperCase() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase()

export async function createOrder(req, res, next) {
  try {
    const product = PRODUCTS[req.body?.productId]
    if (!product) return res.status(400).json({ success: false, message: 'Unknown product.' })
    // Simulated payment verification — in production this is a Stripe/checkout webhook
    const key = licenseKey()
    const order = await Order.create({
      user: req.user._id,
      items: [{ productId: req.body.productId, name: product.name, price: product.price, licenseKey: key, tier: product.tier }],
      total: product.price,
      status: 'completed',
      paymentStatus: 'verified',
    })
    return res.status(201).json({ success: true, order })
  } catch (e) { return next(e) }
}

export async function myOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean()
    return res.json({ success: true, orders })
  } catch (e) { return next(e) }
}

export async function listProducts(_req, res) {
  return res.json({ success: true, products: Object.entries(PRODUCTS).map(([id, p]) => ({ id, ...p })) })
}
