import Project from '../models/Project.js'
import Invoice from '../models/Invoice.js'
export const getProjects = async (req, res) => {
  try {
    let projects

    if (req.user.role === 'client') {
      projects = await Project.find({ client: req.user._id })
        .populate('assignedStaff', 'name email')
    } else if (req.user.role === 'staff') {
      projects = await Project.find({ assignedStaff: req.user._id })
        .populate('client', 'name company')
    } else {
      // admin sees everything
      projects = await Project.find()
        .populate('client', 'name company')
        .populate('assignedStaff', 'name email')
    }

    res.status(200).json(projects)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name company')
      .populate('assignedStaff', 'name email')

    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    res.status(200).json(project)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}


export const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      status,
      progress,
      budget,
      dueDate,
      tags,
      milestones,
      clientId,
      assignedStaff
    } = req.body

    const project = await Project.create({
      name,
      description,
      status,
      progress,
      budget,
      dueDate,
      tags,
      milestones,
      client: clientId,
      assignedStaff
    })

    if (budget && clientId) {
      const budgetNumber = Number(budget.toString().replace(/[^0-9.]/g, ''))

      if (budgetNumber > 0) {
        const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`

        await Invoice.create({
          invoiceNumber,
          description: `${name} — Project Fee`,
          amount: budgetNumber,
          status: 'Upcoming',
          dueDate: dueDate || 'TBD',
          client: clientId
        })

        console.log(`Auto-created invoice ${invoiceNumber} for project ${name}`)
      }
    }

    res.status(201).json(project)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )

    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    res.status(200).json(project)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}