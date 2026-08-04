import { useState, useEffect } from 'react'
import API from '../api/axios'

function AdminInvoices() {
  const [invoices, setInvoices] = useState([])
  const [clients, setClients] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [clientId, setClientId] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchInvoices()
    fetchClients()
  }, [])

  async function fetchInvoices() {
    try {
      const r = await API.get('/invoices')
      setInvoices(r.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function fetchClients() {
    try {
      const r = await API.get('/users')
      setClients(r.data.filter(u => u.role === 'client'))
    } catch (err) {
      console.error(err)
    }
  }

  async function handleCreate() {
    if (!invoiceNumber || !description || !amount || !clientId) return
    try {
      await API.post('/invoices', {
        invoiceNumber,
        description,
        amount: Number(amount),
        dueDate,
        clientId,
        status: 'Upcoming'
      })
      setSuccess('Invoice created and client notified.')
      resetForm()
      setShowForm(false)
      fetchInvoices()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create invoice.')
    }
  }

  async function handleEdit() {
    if (!invoiceNumber || !description || !amount) return
    try {
      const response = await API.patch(`/invoices/${editingInvoice._id}`, {
        invoiceNumber,
        description,
        amount: Number(amount),
        dueDate
      })
      setInvoices(invoices.map(inv =>
        inv._id === editingInvoice._id ? response.data : inv
      ))
      setSuccess('Invoice updated successfully.')
      setEditingInvoice(null)
      resetForm()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update invoice.')
    }
  }

  async function handleDelete(id, invoiceNumber) {
    if (!window.confirm(`Delete invoice ${invoiceNumber}? This cannot be undone.`)) return
    try {
      await API.delete(`/invoices/${id}`)
      setInvoices(invoices.filter(inv => inv._id !== id))
      setSuccess('Invoice deleted.')
    } catch (err) {
      alert('Failed to delete invoice.')
    }
  }

  async function markAsDue(id) {
    try {
      await API.put(`/invoices/${id}`, { status: 'Due' })
      setInvoices(invoices.map(inv =>
        inv._id === id ? { ...inv, status: 'Due' } : inv
      ))
    } catch (err) {
      alert('Failed to update invoice.')
    }
  }

  function startEdit(invoice) {
    setEditingInvoice(invoice)
    setInvoiceNumber(invoice.invoiceNumber)
    setDescription(invoice.description)
    setAmount(invoice.amount.toString())
    setDueDate(invoice.dueDate || '')
    setShowForm(false)
  }

  function resetForm() {
    setInvoiceNumber('')
    setDescription('')
    setAmount('')
    setDueDate('')
    setClientId('')
  }

  const total = invoices.reduce((sum, inv) => sum + inv.amount, 0)
  const paid = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.amount, 0)
  const outstanding = invoices.filter(i => i.status === 'Due').reduce((sum, i) => sum + i.amount, 0)

  if (loading) return <div style={{ color: '#888' }}>Loading...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>Invoice Management</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Create and manage client invoices. Only clients can mark invoices as Paid.
      </p>

      {success && (
        <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#16a34a', marginBottom: '16px' }}>
          ✓ {success}
          <button onClick={() => setSuccess('')} style={{ marginLeft: '12px', background: 'none', border: 'none', cursor: 'pointer', color: '#16a34a', fontSize: '14px' }}>✕</button>
        </div>
      )}

      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <SummaryCard title="Total Billed" value={`$${total.toLocaleString()}`} color="#1a1916" />
        <SummaryCard title="Collected" value={`$${paid.toLocaleString()}`} color="#16a34a" />
        <SummaryCard title="Outstanding" value={`$${outstanding.toLocaleString()}`} color="#d97706" />
      </div>

      <button
        onClick={() => { setShowForm(!showForm); setEditingInvoice(null); resetForm() }}
        style={{ padding: '10px 18px', backgroundColor: '#2d5be3', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', marginBottom: '20px', fontWeight: '500' }}
      >
        {showForm ? '✕ Cancel' : '+ Create Invoice'}
      </button>

      {(showForm || editingInvoice) && (
        <div style={{ backgroundColor: 'white', border: `1px solid ${editingInvoice ? '#d97706' : '#2d5be3'}`, borderRadius: '10px', padding: '24px', marginBottom: '20px' }}>
          <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px' }}>
            {editingInvoice ? `Editing ${editingInvoice.invoiceNumber}` : 'New Invoice'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={labelStyle}>Invoice Number</label>
              <input type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} placeholder="INV-2405" style={inputStyle} />
            </div>
            {!editingInvoice && (
              <div>
                <label style={labelStyle}>Client</label>
                <select value={clientId} onChange={e => setClientId(e.target.value)} style={inputStyle}>
                  <option value="">Select client...</option>
                  {clients.map(c => (
                    <option key={c._id} value={c._id}>{c.name} — {c.company}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label style={labelStyle}>Amount (USD)</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="5000" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Due Date</label>
              <input type="text" value={dueDate} onChange={e => setDueDate(e.target.value)} placeholder="Jun 30" style={inputStyle} />
            </div>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Website Development – Phase 2" style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={editingInvoice ? handleEdit : handleCreate}
              style={{ padding: '10px 20px', backgroundColor: editingInvoice ? '#d97706' : '#2d5be3', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: '500' }}
            >
              {editingInvoice ? 'Save Changes' : 'Create & Notify Client'}
            </button>
            <button
              onClick={() => { setEditingInvoice(null); setShowForm(false); resetForm() }}
              style={{ padding: '10px 20px', backgroundColor: 'white', color: '#444', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', cursor: 'pointer' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', minWidth: '700px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <th style={th}>Invoice</th>
              <th style={th}>Client</th>
              <th style={th}>Description</th>
              <th style={th}>Amount</th>
              <th style={th}>Due</th>
              <th style={th}>Status</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(inv => {
              const colors = {
                Paid: { bg: '#f0fdf4', text: '#16a34a' },
                Due: { bg: '#fef3e2', text: '#d97706' },
                Upcoming: { bg: '#f3f4f6', text: '#6b7280' }
              }[inv.status]

              return (
                <tr key={inv._id}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={td}>
                    <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#888' }}>
                      {inv.invoiceNumber}
                    </span>
                  </td>
                  <td style={td}>{inv.client?.name || '—'}</td>
                  <td style={td}>{inv.description}</td>
                  <td style={td}>
                    <span style={{ fontWeight: '600' }}>${inv.amount.toLocaleString()}</span>
                  </td>
                  <td style={{ ...td, color: '#888' }}>{inv.dueDate}</td>
                  <td style={td}>
                    <span style={{ fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', backgroundColor: colors.bg, color: colors.text }}>
                      {inv.status}
                    </span>
                  </td>
                  <td style={td}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {inv.status === 'Upcoming' && (
                        <button onClick={() => markAsDue(inv._id)} style={{ padding: '4px 10px', fontSize: '11px', border: '1px solid #d97706', borderRadius: '6px', backgroundColor: 'white', color: '#d97706', cursor: 'pointer' }}>
                          Mark Due
                        </button>
                      )}
                      {inv.status === 'Due' && (
                        <span style={{ fontSize: '11px', color: '#d97706' }}>Awaiting payment</span>
                      )}
                      {inv.status === 'Paid' && (
                        <span style={{ fontSize: '11px', color: '#16a34a' }}>✓ Paid by client</span>
                      )}
                      {inv.status !== 'Paid' && (
                        <button onClick={() => startEdit(inv)} style={{ padding: '4px 10px', fontSize: '11px', border: '1px solid #e5e7eb', borderRadius: '6px', backgroundColor: 'white', color: '#444', cursor: 'pointer' }}>
                          ✏️ Edit
                        </button>
                      )}
                      <button onClick={() => handleDelete(inv._id, inv.invoiceNumber)} style={{ padding: '4px 10px', fontSize: '11px', border: '1px solid #fecaca', borderRadius: '6px', backgroundColor: 'white', color: '#e53e3e', cursor: 'pointer' }}>
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {invoices.length === 0 && (
          <div style={{ textAlign: 'center', padding: '32px', color: '#aaa', fontSize: '14px' }}>
            No invoices yet.
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryCard({ title, value, color }) {
  return (
    <div style={{ flex: 1, backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px' }}>
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '8px' }}>{title}</div>
      <div style={{ fontSize: '26px', fontWeight: '600', color }}>{value}</div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }
const th = { textAlign: 'left', padding: '12px 16px', fontSize: '12px', color: '#888', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e5e7eb' }
const td = { padding: '14px 16px', borderBottom: '1px solid #f3f4f6', color: '#333' }

export default AdminInvoices