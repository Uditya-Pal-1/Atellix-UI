import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ productId: String, name: String, price: Number, licenseKey: String, tier: String }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['completed', 'refunded', 'pending'], default: 'completed' },
  razorpayOrderId: { type: String, default: null },
  razorpayPaymentId: { type: String, default: null },
  paymentStatus: { type: String, enum: ['pending', 'verified', 'failed'], default: 'pending' },
}, { timestamps: true })

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema)
