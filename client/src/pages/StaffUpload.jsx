import { useState, useEffect } from 'react'
import API from '../api/axios'

function StaffUpload() {
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [deliverableName, setDeliverableName] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [deliverables, setDeliverables] = useState([])

  useEffect(() => {
    fetchProjects()
    fetchDeliverables()
  }, [])

  async function fetchProjects() {
    try {
      const response = await API.get('/projects')
      setProjects(response.data)
    } catch (err) {
      console.error('Failed to load projects')
    }
  }

  async function fetchDeliverables() {
    try {
      const response = await API.get('/deliverables')
      setDeliverables(response.data)
    } catch (err) {
      console.error('Failed to load deliverables')
    }
  }

  async function handleUpload() {
    if (!file || !selectedProject || !deliverableName) {
      setError('Please fill in all fields and select a file.')
      return
    }

    setUploading(true)
    setError('')
    setSuccess('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('projectId', selectedProject)
      formData.append('name', deliverableName)

      await API.post('/deliverables', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setSuccess('File uploaded successfully! Client has been notified.')
      setFile(null)
      setDeliverableName('')
      setSelectedProject('')
      document.getElementById('fileInput').value = ''
      fetchDeliverables()
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>
        Upload Deliverable
      </h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Upload completed work for client review.
      </p>

      <div style={{ display: 'flex', gap: '20px' }}>

        <div style={{
          flex: 1,
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '10px',
          padding: '24px'
        }}>
          <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '20px' }}>
            New Upload
          </div>

          {success && (
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '8px',
              padding: '12px 14px',
              fontSize: '13px',
              color: '#16a34a',
              marginBottom: '16px'
            }}>
              ✓ {success}
            </div>
          )}

          {error && (
            <div style={{
              backgroundColor: '#fdecea',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '12px 14px',
              fontSize: '13px',
              color: '#e53e3e',
              marginBottom: '16px'
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Select Project</label>
            <select
              value={selectedProject}
              onChange={e => setSelectedProject(e.target.value)}
              style={inputStyle}
            >
              <option value="">Choose a project...</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Deliverable Name</label>
            <input
              type="text"
              value={deliverableName}
              onChange={e => setDeliverableName(e.target.value)}
              placeholder="e.g. Brand Logo Package v2"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Select File</label>
            <div style={{
              border: '2px dashed #e5e7eb',
              borderRadius: '8px',
              padding: '24px',
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: file ? '#f0fdf4' : '#fafafa'
            }}
              onClick={() => document.getElementById('fileInput').click()}
            >
              <div style={{ fontSize: '28px', marginBottom: '8px' }}>
                {file ? '✅' : '📁'}
              </div>
              <div style={{ fontSize: '13px', color: '#888' }}>
                {file ? file.name : 'Click to select file'}
              </div>
              <div style={{ fontSize: '11px', color: '#aaa', marginTop: '4px' }}>
                PDF, ZIP, DOCX, JPG, PNG — max 50MB
              </div>
              <input
                id="fileInput"
                type="file"
                style={{ display: 'none' }}
                onChange={e => setFile(e.target.files[0])}
                accept=".pdf,.zip,.docx,.doc,.jpg,.jpeg,.png"
              />
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: uploading ? '#93aef0' : '#2d5be3',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: '500',
              cursor: uploading ? 'not-allowed' : 'pointer'
            }}
          >
            {uploading ? 'Uploading...' : 'Upload Deliverable'}
          </button>
        </div>

        <div style={{
          width: '340px',
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '10px',
          padding: '24px'
        }}>
          <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '16px' }}>
            Recent Uploads
          </div>

          {deliverables.length === 0 && (
            <div style={{ color: '#aaa', fontSize: '13px' }}>
              No uploads yet.
            </div>
          )}

          {deliverables.map(d => (
            <div key={d._id} style={{
              padding: '12px 0',
              borderBottom: '1px solid #f3f4f6'
            }}>
              <div style={{ fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>
                {d.name}
              </div>
              <div style={{ fontSize: '12px', color: '#888' }}>
                {d.project?.name}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                <span style={{ fontSize: '11px', color: '#aaa' }}>
                  {d.fileType} · {d.fileSize}
                </span>
                <span style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '20px',
                  backgroundColor:
                    d.status === 'Approved' ? '#f0fdf4' :
                    d.status === 'Changes Requested' ? '#fdecea' : '#fef3e2',
                  color:
                    d.status === 'Approved' ? '#16a34a' :
                    d.status === 'Changes Requested' ? '#e53e3e' : '#d97706'
                }}>
                  {d.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '500',
  color: '#444',
  marginBottom: '6px'
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
  backgroundColor: 'white'
}

export default StaffUpload