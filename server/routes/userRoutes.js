import express from 'express'
import { getAllUsers, createUser, deleteUser } from '../controllers/userController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, allowRoles('admin'), getAllUsers)
router.post('/', protect, allowRoles('admin'), createUser)
router.delete('/:id', protect, allowRoles('admin'), deleteUser)

export default router