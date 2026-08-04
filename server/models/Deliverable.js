import mongoose from 'mongoose'

const deliverableSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  fileSize: {
    type: String,
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Pending Approval', 'Approved', 'Changes Requested'],
    default: 'Pending Approval'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const Deliverable = mongoose.model('Deliverable', deliverableSchema)

export default Deliverable