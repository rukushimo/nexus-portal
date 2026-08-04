import { useState, useEffect } from 'react'
import API from '../api/axios'

function Support() {
  const [tickets, setTickets] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('medium')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTickets()
  }, [])

  async function fetchTickets() {
    try {
      const response = await API.get('/tickets')
      setTickets(response.data)
    } catch (err) {
      console.error('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit() {
    if (title.trim() === '') return
    try {
      const response = await API.post('/tickets', { title, priority, description })
      setTickets([response.data, ...tickets])
      setTitle('')
      setPriority('medium')
      setDescription('')
      setShowForm(false)
    } catch (err) {
      alert('Failed to create ticket.')
    }
  }

  if (loading) return <div style={{ color: '#888' }}>Loading tickets...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>Support</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>Raise and track your support requests.</p>

      <button onClick={() => setShowForm(!showForm)} style={{
        padding: '10px 18px', backgroundColor: '#2d5be3', color: 'white',
        border: 'none', borderRadius: '8px', fontSize: '14px',
        cursor: 'pointer', marginBottom: '20px', fontWeight: '500'
      }}>
        {showForm ? '✕ Cancel' : '+ New Ticket'}
      </button>

      {showForm && (
        <div style={{ backgroundColor: 'white', border: '1px solid #2d5be3', borderRadius: '10px', padding: '24px', marginBottom: '20px' }}>
          <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '16px' }}>New Support Ticket</div>
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Issue Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Describe the issue briefly..." style={inputStyle} />
          </div>
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)} style={inputStyle}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              placeholder="Provide more detail..." rows={4}
              style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
          </div>
          <button onClick={handleSubmit} style={{
            padding: '10px 20px', backgroundColor: '#2d5be3', color: 'white',
            border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: '500'
          }}>Submit Ticket</button>
        </div>
      )}

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <th style={th}>ID</th>
              <th style={th}>Issue</th>
              <th style={th}>Priority</th>
              <th style={th}>Status</th>
              <th style={th}>Created</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket._id}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                <td style={td}><span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#888' }}>{ticket._id.slice(-6).toUpperCase()}</span></td>
                <td style={td}>{ticket.title}</td>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: ticket.priority === 'high' ? '#e53e3e' : ticket.priority === 'medium' ? '#d97706' : '#16a34a' }} />
                    <span style={{ textTransform: 'capitalize', fontSize: '13px' }}>{ticket.priority}</span>
                  </div>
                </td>
                <td style={td}>
                  <span style={{
                    fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500',
                    backgroundColor: ticket.status === 'Open' ? '#fdecea' : ticket.status === 'In Progress' ? '#eef1fd' : '#f0fdf4',
                    color: ticket.status === 'Open' ? '#e53e3e' : ticket.status === 'In Progress' ? '#2d5be3' : '#16a34a'
                  }}>{ticket.status}</span>
                </td>
                <td style={{ ...td, color: '#888' }}>{new Date(ticket.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {tickets.length === 0 && <div style={{ textAlign: 'center', padding: '32px', color: '#aaa', fontSize: '14px' }}>No tickets yet.</div>}
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }
const th = { textAlign: 'left', padding: '12px 16px', fontSize: '12px', color: '#888', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e5e7eb' }
const td = { padding: '14px 16px', borderBottom: '1px solid #f3f4f6', color: '#333' }

export default Support