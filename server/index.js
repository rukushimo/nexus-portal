import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import projectRoutes from './routes/projectRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import { createNotification } from './controllers/notificationController.js'
import User from './models/User.js'
import deliverablesRoutes from './routes/deliverablesRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import messageRoutes from './routes/messageRoutes.js'
import ticketRoutes from './routes/ticketRoutes.js'
import invoiceRoutes from './routes/invoiceRoutes.js'
import userRoutes from './routes/userRoutes.js'


dotenv.config()
connectDB()

const app = express()
const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())
app.use('/uploads', express.static('uploads'))

app.use((req, res, next) => {
  req.io = io
  next()
})

app.get('/', (req, res) => {
  res.json({ message: 'Nexus Portal API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/deliverables', deliverablesRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/tickets', ticketRoutes)
app.use('/api/invoices', invoiceRoutes)
app.use('/api/users', userRoutes)

app.post('/api/test-notification', async (req, res) => {
  const client = await User.findOne({ email: 'client@nexus.com' })
  await createNotification(
    io,
    client._id,
    'New Deliverable Uploaded',
    'Brand Logo Package v2 is ready for your review.',
    'approval'
  )
  res.json({ message: 'Notification sent' })
})

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id)

  socket.on('join', (userId) => {
    socket.join(userId)
    console.log(`✓ User ${userId} joined room ${userId}`)
  })

  socket.on('disconnect', (reason) => {
  console.log('Socket disconnected:', socket.id, '— Reason:', reason)
})
})

const PORT = process.env.PORT || 5000

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

export { io }