import express from 'express'
import { getConversations, sendMessage, getContactList, editMessage, deleteMessage } from '../controllers/messageController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getConversations)
router.post('/', protect, sendMessage)
router.get('/contacts', protect, getContactList)
router.put('/:id', protect, editMessage)
router.delete('/:id', protect, deleteMessage)

export default router