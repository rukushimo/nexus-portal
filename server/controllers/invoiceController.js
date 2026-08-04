import Invoice from '../models/Invoice.js'
import { createNotification } from './notificationController.js'

export const getInvoices = async (req, res) => {
  try {
    const query = req.user.role === 'client' ? { client: req.user._id } : {}
    const invoices = await Invoice.find(query)
      .populate('client', 'name company')
      .sort({ createdAt: -1 })
    res.status(200).json(invoices)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const createInvoice = async (req, res) => {
  try {
    const { invoiceNumber, description, amount, status, dueDate, clientId } = req.body
    const invoice = await Invoice.create({
      invoiceNumber,
      description,
      amount,
      status,
      dueDate,
      client: clientId
    })

    await createNotification(
      req.io,
      clientId,
      'New Invoice',
      `Invoice ${invoiceNumber} for $${amount} has been issued.`,
      'invoice'
    )

    res.status(201).json(invoice)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const updateInvoiceStatus = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' })
    res.status(200).json(invoice)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
export const editInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' })
    res.status(200).json(invoice)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id)
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' })
    res.status(200).json({ message: 'Invoice deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}