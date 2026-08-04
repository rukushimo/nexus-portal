import express from 'express'
import {
  uploadDeliverable,
  getDeliverables,
  updateDeliverableStatus,
  downloadDeliverable
} from '../controllers/deliverableController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'
import upload from '../middleware/upload.js'

const router = express.Router()

router.get('/', protect, getDeliverables)
router.post('/', protect, allowRoles('staff', 'admin'), upload.single('file'), uploadDeliverable)
router.put('/:id/status', protect, updateDeliverableStatus)
router.get('/:id/download', protect, downloadDeliverable)

export default router