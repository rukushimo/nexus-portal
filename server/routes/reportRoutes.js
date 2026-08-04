import express from 'express'
import { getAdminStats, getClientStats } from '../controllers/reportController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/admin', protect, allowRoles('admin'), getAdminStats)
router.get('/client', protect, getClientStats)

export default router