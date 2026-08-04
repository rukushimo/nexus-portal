import { useState, useEffect } from 'react'
import API from '../api/axios'
import { useNavigate } from 'react-router-dom'

const milestoneTemplates = [
  'Discovery & Research',
  'Concept Development',
  'Design Execution',
  'Client Review',
  'Final Handoff',
  'Requirements Gathering',
  'UI/UX Design',
  'Frontend Development',
  'Backend & Database',
  'Testing & Launch',
  'Content Calendar',
  'Content Creation',
  'Review & Approval',
  'Publishing & Reporting'
]

const tagOptions = ['Design', 'Branding', 'Web', 'Dev', 'Content', 'Marketing', 'Strategy']

function AddProject() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  const [staffList, setStaffList] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('Planning')
  const [progress, setProgress] = useState(0)
  const [budget, setBudget] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [clientId, setClientId] = useState('')
  const [assignedStaff, setAssignedStaff] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [selectedMilestones, setSelectedMilestones] = useState([])
  const [customMilestone, setCustomMilestone] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOptions()
  }, [])

  async function loadOptions() {
    try {
      const res = await API.get('/users')
      setClients(res.data.filter(u => u.role === 'client'))
      setStaffList(res.data.filter(u => u.role === 'staff'))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function toggleTag(tag) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  function toggleMilestone(title) {
    setSelectedMilestones(prev =>
      prev.find(m => m.title === title)
        ? prev.filter(m => m.title !== title)
        : [...prev, { title, done: false }]
    )
  }

  function addCustomMilestone() {
    if (!customMilestone.trim()) return
    setSelectedMilestones(prev => [...prev, { title: customMilestone.trim(), done: false }])
    setCustomMilestone('')
  }

  function removeMilestone(title) {
    setSelectedMilestones(prev => prev.filter(m => m.title !== title))
  }

  async function handleSubmit() {
    setError('')
    if (!name || !clientId || !assignedStaff) {
      setError('Project name, client, and assigned staff are required.')
      return
    }

    try {
      await API.post('/projects', {
        name,
        description,
        status,
        progress: Number(progress),
        budget,
        dueDate,
        tags: selectedTags,
        milestones: selectedMilestones,
        clientId,
        assignedStaff
      })

      setSuccess(`Project "${name}" created and assigned successfully.`)
      setTimeout(() => navigate('/projects'), 1200)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project.')
    }
  }

  if (loading) return <div style={{ color: '#888' }}>Loading...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>New Project</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Create a project and assign it to a client and staff member.
      </p>

      {success && (
        <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#16a34a', marginBottom: '16px' }}>
          ✓ {success}
        </div>
      )}
      {error && (
        <div style={{ backgroundColor: '#fdecea', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#e53e3e', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '24px', maxWidth: '720px' }}>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={labelStyle}>Project Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Brand Identity Redesign" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} style={inputStyle}>
              <option value="Planning">Planning</option>
              <option value="In Progress">In Progress</option>
              <option value="Review">Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Client</label>
            <select value={clientId} onChange={e => setClientId(e.target.value)} style={inputStyle}>
              <option value="">Select client...</option>
              {clients.map(c => (
                <option key={c._id} value={c._id}>{c.name} — {c.company}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Assign to Staff</label>
            <select value={assignedStaff} onChange={e => setAssignedStaff(e.target.value)} style={inputStyle}>
              <option value="">Select staff member...</option>
              {staffList.map(s => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Budget</label>
            <input type="text" value={budget} onChange={e => setBudget(e.target.value)} placeholder="$8,400" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Due Date</label>
            <input type="text" value={dueDate} onChange={e => setDueDate(e.target.value)} placeholder="Jun 20" style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
            placeholder="Brief description of the project scope..."
            style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={labelStyle}>Progress: {progress}%</label>
          <input type="range" min="0" max="100" value={progress} onChange={e => setProgress(e.target.value)} style={{ width: '100%' }} />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>Tags</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {tagOptions.map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: selectedTags.includes(tag) ? '1px solid #2d5be3' : '1px solid #e5e7eb',
                  backgroundColor: selectedTags.includes(tag) ? '#eef1fd' : 'white',
                  color: selectedTags.includes(tag) ? '#2d5be3' : '#666',
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontWeight: selectedTags.includes(tag) ? '500' : 'normal'
                }}
              >
                {selectedTags.includes(tag) ? '✓ ' : ''}{tag}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>Milestones — click to add</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
            {milestoneTemplates.map(m => {
              const isSelected = selectedMilestones.find(sm => sm.title === m)
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMilestone(m)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    border: isSelected ? '1px solid #16a34a' : '1px solid #e5e7eb',
                    backgroundColor: isSelected ? '#f0fdf4' : 'white',
                    color: isSelected ? '#16a34a' : '#666',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: isSelected ? '500' : 'normal'
                  }}
                >
                  {isSelected ? '✓ ' : '+ '}{m}
                </button>
              )
            })}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              type="text"
              value={customMilestone}
              onChange={e => setCustomMilestone(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && addCustomMilestone()}
              placeholder="Add a custom milestone..."
              style={{ ...inputStyle, flex: 1 }}
            />
            <button type="button" onClick={addCustomMilestone} style={{ padding: '0 16px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: 'white', cursor: 'pointer', fontSize: '13px' }}>
              Add
            </button>
          </div>

          {selectedMilestones.length > 0 && (
            <div style={{ backgroundColor: '#fafafa', border: '1px solid #f3f4f6', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>Selected milestones, in order:</div>
              {selectedMilestones.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontSize: '13px' }}>
                  <span>{i + 1}. {m.title}</span>
                  <button type="button" onClick={() => removeMilestone(m.title)} style={{ background: 'none', border: 'none', color: '#e53e3e', cursor: 'pointer', fontSize: '12px' }}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={handleSubmit} style={{ padding: '12px 24px', backgroundColor: '#2d5be3', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>
          Create Project
        </button>
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '6px' }
const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }

export default AddProject