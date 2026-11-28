import express from 'express'
import { requireAuth } from '../middlewares/requireAuth.js'
import { createOrder, listProducts, myOrders } from '../controllers/orderController.js'

const router = express.Router()
router.get('/products', listProducts)
router.post('/', requireAuth, createOrder)
router.get('/mine', requireAuth, myOrders)
export default router
