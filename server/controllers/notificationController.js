import Notification from '../models/Notification.js'

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id
    }).sort({ createdAt: -1 })

    res.status(200).json(notifications)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const markAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { read: true }
    )
    res.status(200).json({ message: 'All notifications marked as read' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createNotification = async (io, recipientId, title, message, type) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      title,
      message,
      type
    })

    io.to(recipientId.toString()).emit('notification', notification)

    return notification
  } catch (error) {
    console.error('Notification error:', error)
  }
}