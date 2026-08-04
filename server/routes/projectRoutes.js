import express from 'express'
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject
} from '../controllers/projectController.js'
import { protect, allowRoles } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, getProjects)
router.get('/:id', protect, getProjectById)
router.post('/', protect, allowRoles('admin', 'staff'), createProject)
router.put('/:id', protect, allowRoles('admin', 'staff'), updateProject)

export default router