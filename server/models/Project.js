import mongoose from 'mongoose'

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false }
})

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Planning', 'In Progress', 'Review', 'Completed'],
    default: 'Planning'
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  budget: {
    type: String
  },
  dueDate: {
    type: String
  },
  tags: [String],
  milestones: [milestoneSchema],
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const Project = mongoose.model('Project', projectSchema)

export default Project