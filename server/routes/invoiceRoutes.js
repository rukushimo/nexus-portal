import express from 'express'
import { getInvoices, createInvoice, updateInvoiceStatus, editInvoice, deleteInvoice } from '../controllers/invoiceController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getInvoices)
router.post('/', protect, allowRoles('admin', 'staff'), createInvoice)
router.put('/:id', protect, allowRoles('admin', 'staff'), updateInvoiceStatus)
router.patch('/:id', protect, allowRoles('admin'), editInvoice)
router.delete('/:id', protect, allowRoles('admin'), deleteInvoice)

export default router

