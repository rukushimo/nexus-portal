import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './models/User.js'
import Project from './models/Project.js'

dotenv.config()

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('MongoDB Connected')

    const client = await User.findOne({ email: 'client@nexus.com' })
    const staff = await User.findOne({ email: 'staff@nexus.com' })

    if (!client) {
      console.log('Client user not found. Run register first.')
      process.exit(1)
    }

    await Project.deleteMany({})
    console.log('Cleared existing projects')

    const projects = [
      {
        name: 'Brand Identity Redesign',
        description: 'Complete overhaul of brand identity including logo, color palette and typography.',
        status: 'In Progress',
        progress: 68,
        budget: '$8,400',
        dueDate: 'Jun 20',
        tags: ['Design', 'Branding'],
        client: client._id,
        assignedStaff: staff?._id,
        milestones: [
          { title: 'Discovery & Research', done: true },
          { title: 'Concept Development', done: true },
          { title: 'Design Execution', done: false },
          { title: 'Client Review', done: false },
          { title: 'Final Handoff', done: false },
        ]
      },
      {
        name: 'E-commerce Website',
        description: 'Full e-commerce platform with product catalog, cart and checkout.',
        status: 'Review',
        progress: 90,
        budget: '$22,000',
        dueDate: 'Jun 5',
        tags: ['Web', 'Dev'],
        client: client._id,
        assignedStaff: staff?._id,
        milestones: [
          { title: 'Requirements Gathering', done: true },
          { title: 'UI/UX Design', done: true },
          { title: 'Frontend Development', done: true },
          { title: 'Backend & Database', done: true },
          { title: 'Testing & Launch', done: false },
        ]
      },
      {
        name: 'Q3 Content Strategy',
        description: 'Comprehensive content strategy for Q3 including blog posts and social media.',
        status: 'Planning',
        progress: 20,
        budget: '$4,200',
        dueDate: 'Jul 15',
        tags: ['Content'],
        client: client._id,
        assignedStaff: staff?._id,
        milestones: [
          { title: 'Audience Research', done: true },
          { title: 'Content Calendar', done: false },
          { title: 'Content Creation', done: false },
          { title: 'Review & Approval', done: false },
          { title: 'Publishing & Reporting', done: false },
        ]
      },
    ]

    await Project.insertMany(projects)
    console.log('Projects seeded successfully')
    import Invoice from './models/Invoice.js'

await Invoice.deleteMany({})

await Invoice.insertMany([
  { invoiceNumber: 'INV-2401', description: 'Brand Identity – Phase 1', amount: 3500, status: 'Paid', dueDate: 'May 1', client: client._id },
  { invoiceNumber: 'INV-2402', description: 'Website Development Deposit', amount: 7700, status: 'Paid', dueDate: 'May 10', client: client._id },
  { invoiceNumber: 'INV-2403', description: 'Brand Identity – Phase 2', amount: 4900, status: 'Due', dueDate: 'Jun 1', client: client._id },
  { invoiceNumber: 'INV-2404', description: 'Content Strategy Retainer', amount: 1400, status: 'Upcoming', dueDate: 'Jun 15', client: client._id },
])
console.log('Invoices seeded')

    process.exit(0)
  } catch (error) {
    console.error(error)
    process.exit(1)
  }
}

seedDatabase()