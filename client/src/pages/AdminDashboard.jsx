import { useState, useEffect } from 'react'
import API from '../api/axios'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('/reports/admin')
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ color: '#888' }}>Loading...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>Admin Dashboard</h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '28px' }}>Full system overview.</p>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <StatCard title="Total Clients" value={stats?.totalClients || 0} color="#2d5be3" />
        <StatCard title="Total Staff" value={stats?.totalStaff || 0} color="#0d7d6b" />
        <StatCard title="Total Projects" value={stats?.totalProjects || 0} color="#7c3aed" />
        <StatCard title="Active Projects" value={stats?.activeProjects || 0} color="#d97706" />
        <StatCard title="Completed" value={stats?.completedProjects || 0} color="#16a34a" />
        <StatCard title="Pending Approvals" value={stats?.pendingApprovals || 0} color="#e53e3e" />
      </div>

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px' }}>
        <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '16px' }}>Projects by Status</div>
        {stats?.projectsByStatus?.map(s => (
          <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
            <span style={{ fontSize: '13px' }}>{s._id}</span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatCard({ title, value, color }) {
  return (
    <div style={{ flex: 1, minWidth: '140px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px' }}>
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '8px' }}>{title}</div>
      <div style={{ fontSize: '28px', fontWeight: '600', color }}>{value}</div>
    </div>
  )
}

export default AdminDashboard