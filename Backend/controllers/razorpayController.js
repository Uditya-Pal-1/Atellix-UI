import crypto from 'node:crypto'
import Razorpay from 'razorpay'
import { Order } from '../models/Order.js'
import { PRODUCTS } from './orderController.js'

let razorpay = null
export function getRazorpay() {
  if (!razorpay && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
  }
  return razorpay
}

export async function createRazorpayOrder(req, res, next) {
  try {
    const rp = getRazorpay()
    if (!rp) return res.status(503).json({ success: false, message: 'Payments are not configured.' })
    const product = PRODUCTS[req.body?.productId]
    if (!product) return res.status(400).json({ success: false, message: 'Unknown product.' })
    const amountPaise = Math.round(product.price * 100)
    const rpOrder = await rp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `atx_${Date.now()}`,
      notes: { userId: String(req.user._id), productId: req.body.productId },
    })
    const order = await Order.create({
      user: req.user._id,
      razorpayOrderId: rpOrder.id,
      items: [{ productId: req.body.productId, name: product.name, price: product.price, tier: product.tier }],
      total: product.price,
      status: 'pending',
      paymentStatus: 'pending',
    })
    return res.status(201).json({ success: true, orderId: order._id, razorpayOrderId: rpOrder.id, amount: amountPaise, currency: 'INR', keyId: process.env.RAZORPAY_KEY_ID })
  } catch (e) { return next(e) }
}

export async function razorpayWebhook(req, res, next) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET
    if (!secret) return res.status(503).json({ success: false, message: 'Webhook not configured.' })
    const signature = req.headers['x-razorpay-signature']
    const expected = crypto.createHmac('sha256', secret).update((Buffer.isBuffer(req.body)?req.body.toString('utf8'):JSON.stringify(req.body||{})) || '').digest('hex')
    if (signature !== expected) return res.status(400).json({ success: false, message: 'Invalid signature.' })

    const event = req.body?.event
    const payment = req.body?.payload?.payment?.entity
    const orderId = payment?.order_id
    if (event === 'payment.captured' && orderId) {
      const order = await Order.findOne({ razorpayOrderId: orderId })
      if (order && order.paymentStatus !== 'verified') {
        const key = 'ATX-' + crypto.randomBytes(4).toString('hex').toUpperCase() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase()
        order.items = order.items.map((i) => ({ ...i, licenseKey: key }))
        order.status = 'completed'
        order.paymentStatus = 'verified'
        order.razorpayPaymentId = payment.id
        await order.save()
      }
    }
    return res.json({ success: true })
  } catch (e) { return next(e) }
}

// Fallback verification when webhook isn't reachable (dev)
export async function verifyRazorpayPayment(req, res, next) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {}
    const secret = process.env.RAZORPAY_KEY_SECRET
    if (!secret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment details.' })
    }
    const expected = crypto.createHmac('sha256', `${razorpay_order_id}|${razorpay_payment_id}`).update(secret).digest('hex')
    if (expected !== razorpay_signature) return res.status(400).json({ success: false, message: 'Payment verification failed.' })
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id, user: req.user._id })
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' })
    if (order.paymentStatus !== 'verified') {
      const key = 'ATX-' + crypto.randomBytes(4).toString('hex').toUpperCase() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase()
      order.items = order.items.map((i) => ({ ...i, licenseKey: key }))
      order.status = 'completed'
      order.paymentStatus = 'verified'
      order.razorpayPaymentId = razorpay_payment_id
      await order.save()
    }
    return res.json({ success: true, order })
  } catch (e) { return next(e) }
}
