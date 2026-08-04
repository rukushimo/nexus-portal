import User from '../models/User.js'
import Project from '../models/Project.js'
import Deliverable from '../models/Deliverable.js'
import Notification from '../models/Notification.js'

export const getAdminStats = async (req, res) => {
  try {
    const totalClients = await User.countDocuments({ role: 'client' })
    const totalStaff = await User.countDocuments({ role: 'staff' })
    const totalProjects = await Project.countDocuments()
    const activeProjects = await Project.countDocuments({ status: 'In Progress' })
    const completedProjects = await Project.countDocuments({ status: 'Completed' })
    const pendingApprovals = await Deliverable.countDocuments({ status: 'Pending Approval' })
    const projectsByStatus = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])

    res.status(200).json({
      totalClients,
      totalStaff,
      totalProjects,
      activeProjects,
      completedProjects,
      pendingApprovals,
      projectsByStatus
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getClientStats = async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments({ client: req.user._id })
    const activeProjects = await Project.countDocuments({ client: req.user._id, status: 'In Progress' })
    const pendingApprovals = await Deliverable.countDocuments({ client: req.user._id, status: 'Pending Approval' })
    const projects = await Project.find({ client: req.user._id })

    res.status(200).json({
      totalProjects,
      activeProjects,
      pendingApprovals,
      projects
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}