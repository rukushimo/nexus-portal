import { useState, useEffect } from 'react'
import API from '../api/axios'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('client')
  const [company, setCompany] = useState('')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  async function fetchUsers() {
    try {
      const response = await API.get('/users')
      setUsers(response.data)
    } catch (err) {
      console.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate() {
    if (!name || !email || !password) {
      setError('Name, email and password are required.')
      return
    }

    try {
      setError('')
      await API.post('/users', { name, email, password, role, company })
      setSuccess(`Account created for ${name}. They can now log in.`)
      setName('')
      setEmail('')
      setPassword('')
      setRole('client')
      setCompany('')
      setShowForm(false)
      fetchUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user.')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    try {
      await API.delete(`/users/${id}`)
      setUsers(users.filter(u => u._id !== id))
    } catch (err) {
      alert('Failed to delete user.')
    }
  }

  const roleColors = {
    client: { bg: '#eef1fd', text: '#2d5be3' },
    staff: { bg: '#e6f4f1', text: '#0d7d6b' },
    admin: { bg: '#f0ebff', text: '#7c3aed' }
  }

  if (loading) return <div style={{ color: '#888' }}>Loading users...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>
        User Management
      </h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Create and manage client and staff accounts.
      </p>

      {success && (
        <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#16a34a', marginBottom: '16px' }}>
          ✓ {success}
        </div>
      )}

      <button
        onClick={() => setShowForm(!showForm)}
        style={{ padding: '10px 18px', backgroundColor: '#2d5be3', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', marginBottom: '20px', fontWeight: '500' }}
      >
        {showForm ? '✕ Cancel' : '+ Create New Account'}
      </button>

      {showForm && (
        <div style={{ backgroundColor: 'white', border: '1px solid #2d5be3', borderRadius: '10px', padding: '24px', marginBottom: '20px' }}>
          <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px' }}>New Account</div>

          {error && (
            <div style={{ backgroundColor: '#fdecea', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px', fontSize: '13px', color: '#e53e3e', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@company.com" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimum 6 characters" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              <select value={role} onChange={e => setRole(e.target.value)} style={inputStyle}>
                <option value="client">Client</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {role === 'client' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Company Name</label>
              <input type="text" value={company} onChange={e => setCompany(e.target.value)} placeholder="Aiko Technologies" style={inputStyle} />
            </div>
          )}

          <button onClick={handleCreate} style={{ padding: '10px 20px', backgroundColor: '#2d5be3', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', fontWeight: '500' }}>
            Create Account
          </button>
        </div>
      )}

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f9fafb' }}>
              <th style={th}>Name</th>
              <th style={th}>Email</th>
              <th style={th}>Role</th>
              <th style={th}>Company</th>
              <th style={th}>Joined</th>
              <th style={th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: roleColors[u.role].bg, color: roleColors[u.role].text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '600', flexShrink: 0 }}>
                      {u.name.substring(0, 2).toUpperCase()}
                    </div>
                    {u.name}
                  </div>
                </td>
                <td style={{ ...td, color: '#888' }}>{u.email}</td>
                <td style={td}>
                  <span style={{ fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', backgroundColor: roleColors[u.role].bg, color: roleColors[u.role].text }}>
                    {u.role}
                  </span>
                </td>
                <td style={{ ...td, color: '#888' }}>{u.company || '—'}</td>
                <td style={{ ...td, color: '#888' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td style={td}>
                  <button onClick={() => handleDelete(u._id)} style={{ padding: '5px 12px', fontSize: '12px', border: '1px solid #fecaca', borderRadius: '6px', backgroundColor: 'white', cursor: 'pointer', color: '#e53e3e' }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }
const th = { textAlign: 'left', padding: '12px 16px', fontSize: '12px', color: '#888', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e5e7eb' }
const td = { padding: '14px 16px', borderBottom: '1px solid #f3f4f6', color: '#333' }

export default AdminUsers