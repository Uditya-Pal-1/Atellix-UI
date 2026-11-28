import express from 'express'
import { requireAuth } from '../middlewares/requireAuth.js'
import { requireAdmin } from '../controllers/accountController.js'
import {
  adminDeleteInquiry, adminDeleteReview, adminDeleteUser, adminInquiries,
  adminReviews, adminSetInquiryStatus, adminSetReviewStatus,
} from '../controllers/adminController.js'

const router = express.Router()
router.use(requireAuth, requireAdmin)

router.get('/reviews', adminReviews)
router.patch('/reviews/:id', adminSetReviewStatus)
router.delete('/reviews/:id', adminDeleteReview)
router.get('/inquiries', adminInquiries)
router.patch('/inquiries/:id', adminSetInquiryStatus)
router.delete('/inquiries/:id', adminDeleteInquiry)
router.delete('/users/:id', adminDeleteUser)

export default router

import {
  analytics, auditLogs, createComponent, deleteComponent, listComponents, updateComponent,
} from '../controllers/adminCatalogController.js'

router.get('/components', listComponents)
router.post('/components', createComponent)
router.patch('/components/:id', updateComponent)
router.delete('/components/:id', deleteComponent)
router.get('/analytics', analytics)
router.get('/audit-logs', auditLogs)
