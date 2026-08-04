import { useState, useEffect } from 'react'
import API from '../api/axios'

function Approvals() {
  const [deliverables, setDeliverables] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDeliverables()
  }, [])

  async function fetchDeliverables() {
    try {
      const response = await API.get('/deliverables')
      setDeliverables(response.data)
    } catch (err) {
      setError('Failed to load deliverables.')
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(id, status) {
    try {
      const response = await API.put(`/deliverables/${id}/status`, { status })
      setDeliverables(deliverables.map(d =>
        d._id === id ? response.data : d
      ))
    } catch (err) {
      alert('Failed to update status.')
    }
  }

  async function downloadFile(id, name) {
    try {
      const response = await API.get(`/deliverables/${id}/download`, {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', name)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Failed to download file.')
    }
  }

  const approvedCount = deliverables.filter(d => d.status === 'Approved').length
  const pendingCount = deliverables.filter(d => d.status === 'Pending Approval').length

  if (loading) return (
    <div style={{ color: '#888', fontSize: '14px' }}>Loading deliverables...</div>
  )

  if (error) return (
    <div style={{ color: '#e53e3e', fontSize: '14px' }}>{error}</div>
  )

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>
        Approvals
      </h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '24px' }}>
        Review and approve work submitted by your team.
      </p>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '28px' }}>
        <SummaryCard label="Pending Review" value={pendingCount} color="#d97706" bg="#fef3e2" />
        <SummaryCard label="Approved" value={approvedCount} color="#16a34a" bg="#f0fdf4" />
        <SummaryCard label="Total" value={deliverables.length} color="#2d5be3" bg="#eef1fd" />
      </div>

      {deliverables.length === 0 && (
        <div style={{
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '10px',
          padding: '40px',
          textAlign: 'center',
          color: '#888',
          fontSize: '14px'
        }}>
          No deliverables yet. Your team will upload files here for your review.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {deliverables.map(item => (
          <DeliverableCard
            key={item._id}
            item={item}
            onApprove={() => updateStatus(item._id, 'Approved')}
            onReject={() => updateStatus(item._id, 'Changes Requested')}
            onDownload={() => downloadFile(item._id, item.originalName)}
          />
        ))}
      </div>
    </div>
  )
}

function DeliverableCard({ item, onApprove, onReject, onDownload }) {
  const fileIcons = { PDF: '📄', ZIP: '📦', DOCX: '📝', JPG: '🖼', PNG: '🖼' }

  const cardBorder =
    item.status === 'Approved' ? '#16a34a' :
    item.status === 'Changes Requested' ? '#e53e3e' :
    '#e5e7eb'

  const cardBg =
    item.status === 'Approved' ? '#f0fdf4' :
    item.status === 'Changes Requested' ? '#fdecea' :
    'white'

  return (
    <div style={{
      backgroundColor: cardBg,
      border: `1px solid ${cardBorder}`,
      borderRadius: '10px',
      padding: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      transition: 'all 0.3s ease'
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        borderRadius: '10px',
        backgroundColor: item.status === 'Approved' ? '#dcfce7' :
          item.status === 'Changes Requested' ? '#fdecea' : '#eef1fd',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '22px',
        flexShrink: 0
      }}>
        {item.status === 'Approved' ? '✅' :
         item.status === 'Changes Requested' ? '❌' :
         fileIcons[item.fileType] || '📁'}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
          {item.name}
        </div>
        <div style={{ fontSize: '12px', color: '#888' }}>
          {item.fileType} · {item.fileSize} · Uploaded by {item.uploadedBy?.name}
        </div>
        <div style={{ fontSize: '12px', color: '#aaa', marginTop: '2px' }}>
          Project: {item.project?.name}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {item.status === 'Approved' && (
          <>
            <span style={{
              backgroundColor: '#f0fdf4',
              color: '#16a34a',
              border: '1px solid #bbf7d0',
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '500'
            }}>
              ✓ Approved
            </span>
            <button onClick={onDownload} style={ghostBtn}>
              ⬇ Download
            </button>
          </>
        )}

        {item.status === 'Changes Requested' && (
          <span style={{
            backgroundColor: '#fdecea',
            color: '#e53e3e',
            border: '1px solid #fecaca',
            padding: '6px 14px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: '500'
          }}>
            ✕ Changes Requested
          </span>
        )}

        {item.status === 'Pending Approval' && (
          <>
            <button onClick={onDownload} style={ghostBtn}>
              ⬇ Download
            </button>
            <button onClick={onApprove} style={approveBtn}>
              ✓ Approve
            </button>
            <button onClick={onReject} style={rejectBtn}>
              Request Changes
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function SummaryCard({ label, value, color, bg }) {
  return (
    <div style={{
      flex: 1,
      backgroundColor: bg,
      border: `1px solid ${color}30`,
      borderRadius: '10px',
      padding: '18px 20px'
    }}>
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '6px' }}>{label}</div>
      <div style={{ fontSize: '28px', fontWeight: '600', color }}>{value}</div>
    </div>
  )
}

const ghostBtn = {
  padding: '7px 14px',
  fontSize: '13px',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  backgroundColor: 'white',
  cursor: 'pointer',
  color: '#444',
  fontWeight: '500'
}

const approveBtn = {
  padding: '7px 14px',
  fontSize: '13px',
  border: 'none',
  borderRadius: '8px',
  backgroundColor: '#16a34a',
  cursor: 'pointer',
  color: 'white',
  fontWeight: '500'
}

const rejectBtn = {
  padding: '7px 14px',
  fontSize: '13px',
  border: '1px solid #fecaca',
  borderRadius: '8px',
  backgroundColor: 'white',
  cursor: 'pointer',
  color: '#e53e3e',
  fontWeight: '500'
}

export default Approvals