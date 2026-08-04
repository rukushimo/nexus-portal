import Deliverable from '../models/Deliverable.js'
import Project from '../models/Project.js'
import { createNotification } from './notificationController.js'

export const uploadDeliverable = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    const { projectId, name } = req.body

    const project = await Project.findById(projectId)
    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    const fileSizeKB = req.file.size / 1024
    const fileSize = fileSizeKB > 1024
      ? `${(fileSizeKB / 1024).toFixed(1)} MB`
      : `${fileSizeKB.toFixed(0)} KB`

    const fileExtension = req.file.originalname.split('.').pop().toUpperCase()

    const deliverable = await Deliverable.create({
      name: name || req.file.originalname,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileType: fileExtension,
      fileSize,
      project: projectId,
      uploadedBy: req.user._id,
      client: project.client
    })

    await createNotification(
      req.io,
      project.client,
      'New Deliverable Ready',
      `${deliverable.name} has been uploaded for your review.`,
      'approval'
    )

    res.status(201).json(deliverable)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getDeliverables = async (req, res) => {
  try {
    let deliverables

    if (req.user.role === 'client') {
      deliverables = await Deliverable.find({ 
        client: req.user._id
      })
        .populate('project', 'name')
        .populate('uploadedBy', 'name')
        .sort({ createdAt: -1 })
    } else {
      deliverables = await Deliverable.find()
        .populate('project', 'name')
        .populate('client', 'name company')
        .populate('uploadedBy', 'name')
        .sort({ createdAt: -1 })
    }

    res.status(200).json(deliverables)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateDeliverableStatus = async (req, res) => {
  try {
    const { status } = req.body

    const deliverable = await Deliverable.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )

    if (!deliverable) {
      return res.status(404).json({ message: 'Deliverable not found' })
    }

    if (status === 'Approved') {
      await createNotification(
        req.io,
        deliverable.uploadedBy,
        'Deliverable Approved',
        `${deliverable.name} has been approved by the client.`,
        'approval'
      )
    }

    if (status === 'Changes Requested') {
      await createNotification(
        req.io,
        deliverable.uploadedBy,
        'Changes Requested',
        `The client has requested changes to ${deliverable.name}.`,
        'approval'
      )
    }

    res.status(200).json(deliverable)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const downloadDeliverable = async (req, res) => {
  try {
    const deliverable = await Deliverable.findById(req.params.id)

    if (!deliverable) {
      return res.status(404).json({ message: 'Deliverable not found' })
    }

    res.download(deliverable.filePath, deliverable.originalName)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}