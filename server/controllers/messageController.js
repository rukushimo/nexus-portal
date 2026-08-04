import Message from '../models/Message.js'
import User from '../models/User.js'
import Project from '../models/Project.js'

export const getConversations = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { recipient: req.user._id }]
    })
      .populate('sender', 'name role')
      .populate('recipient', 'name role')
      .sort({ createdAt: 1 })

    res.status(200).json(messages)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const sendMessage = async (req, res) => {
  try {
    const { recipientId, text } = req.body

    if (!recipientId || !text) {
      return res.status(400).json({ message: 'Recipient and text are required' })
    }

    const message = await Message.create({
      sender: req.user._id,
      recipient: recipientId,
      text
    })

    const populated = await Message.findById(message._id)
      .populate('sender', 'name role')
      .populate('recipient', 'name role')

    console.log('📨 Message saved. Emitting to room:', recipientId.toString())

const room = req.io.sockets.adapter.rooms.get(recipientId.toString())

req.io.to(recipientId.toString()).emit('message', populated)
console.log('📨 Emit complete')
    res.status(201).json(populated)
  } catch (error) {
    console.error('Send message error:', error)
    res.status(500).json({ message: error.message })
  }
}

export const getContactList = async (req, res) => {
  try {
    if (req.user.role === 'client') {
      const projects = await Project.find({ client: req.user._id })
        .populate('assignedStaff', 'name role email')

      const staffMap = {}
      projects.forEach(p => {
        if (p.assignedStaff && p.assignedStaff._id) {
          staffMap[p.assignedStaff._id.toString()] = p.assignedStaff
        }
      })

      const result = Object.values(staffMap)
      console.log('Contact list for client:', result.map(r => r.name))
      return res.status(200).json(result)
    }

    if (req.user.role === 'staff') {
      const projects = await Project.find({ assignedStaff: req.user._id })
        .populate('client', 'name company role email')

      const clientMap = {}
      projects.forEach(p => {
        if (p.client && p.client._id) {
          clientMap[p.client._id.toString()] = p.client
        }
      })

      const result = Object.values(clientMap)
      console.log('Contact list for staff:', result.map(r => r.name))
      return res.status(200).json(result)
    }

    const everyone = await User.find({ role: { $in: ['staff', 'client'] } })
      .select('name role company email')
    res.status(200).json(everyone)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
export const editMessage = async (req, res) => {
  try {
    const { text } = req.body
    const message = await Message.findById(req.params.id)

    if (!message) return res.status(404).json({ message: 'Message not found' })
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own messages' })
    }

    message.text = text
    message.edited = true
    await message.save()

    const populated = await Message.findById(message._id)
      .populate('sender', 'name role')
      .populate('recipient', 'name role')

    req.io.to(message.recipient.toString()).emit('messageEdited', populated)

    res.status(200).json(populated)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)

    if (!message) return res.status(404).json({ message: 'Message not found' })
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own messages' })
    }

    message.deleted = true
    message.text = ''
    await message.save()

    req.io.to(message.recipient.toString()).emit('messageDeleted', message._id)

    res.status(200).json({ message: 'Message deleted', id: message._id })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}