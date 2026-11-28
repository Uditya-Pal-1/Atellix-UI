import express from 'express'
import { requireAuth } from '../middlewares/requireAuth.js'
import { createOrder, listProducts, myOrders, verifyLicense } from '../controllers/orderController.js'
import { createRazorpayOrder, verifyRazorpayPayment } from '../controllers/razorpayController.js'

const router = express.Router()
router.get('/products', listProducts)
router.post('/', requireAuth, createOrder)
router.get('/mine', requireAuth, myOrders)
router.get('/verify', verifyLicense)
router.post('/razorpay/create', requireAuth, createRazorpayOrder)
router.post('/razorpay/verify', requireAuth, verifyRazorpayPayment)
export default router
