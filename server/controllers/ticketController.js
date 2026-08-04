import Ticket from '../models/Ticket.js'
import { createNotification } from './notificationController.js'
import Project from '../models/Project.js'

export const getTickets = async (req, res) => {
  try {
    let query = {}

    if (req.user.role === 'client') {
      query = { client: req.user._id }
    } else if (req.user.role === 'staff') {
      const myProjects = await Project.find({ assignedStaff: req.user._id })
      const myClientIds = [...new Set(myProjects.map(p => p.client.toString()))]
      query = { client: { $in: myClientIds } }
    }
    // admin gets {} = everything

    const tickets = await Ticket.find(query)
      .populate('client', 'name company')
      .populate('agent', 'name')
      .sort({ createdAt: -1 })

    res.status(200).json(tickets)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createTicket = async (req, res) => {
  try {
    const { title, description, priority } = req.body
    const ticket = await Ticket.create({
      title,
      description,
      priority,
      client: req.user._id
    })
    res.status(201).json(ticket)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })

    await createNotification(
      req.io,
      ticket.client,
      'Ticket Updated',
      `Your ticket "${ticket.title}" status changed to ${ticket.status}`,
      'ticket'
    )
    res.status(200).json(ticket)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}