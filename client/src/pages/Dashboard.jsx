import { useState, useEffect } from 'react'
import API from '../api/axios'
import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('/reports/client')
      .then(r => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ color: '#888' }}>Loading...</div>

  return (
    <div>
      <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '4px' }}>
        Good morning, {user?.name}
      </h2>
      <p style={{ color: '#888', fontSize: '14px', marginBottom: '28px' }}>
        Here is what is happening with your projects today.
      </p>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '28px' }}>
        <StatCard title="Total Projects" value={stats?.totalProjects || 0} note="All time" />
        <StatCard title="Active Projects" value={stats?.activeProjects || 0} note="In progress" color="#2d5be3" />
        <StatCard title="Pending Approvals" value={stats?.pendingApprovals || 0} note="Awaiting review" color="#d97706" />
      </div>

      <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px' }}>
        <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '16px' }}>Your Projects</div>
        {stats?.projects?.map(p => (
          <div key={p._id} style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: '500' }}>{p.name}</span>
              <span style={{ fontSize: '11px', color: '#888' }}>{p.progress}%</span>
            </div>
            <div style={{ backgroundColor: '#f3f4f6', borderRadius: '4px', height: '6px' }}>
              <div style={{ height: '100%', width: `${p.progress}%`, backgroundColor: p.progress >= 80 ? '#16a34a' : '#2d5be3', borderRadius: '4px' }} />
            </div>
            <div style={{ fontSize: '11px', color: '#aaa', marginTop: '4px' }}>Due {p.dueDate}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatCard({ title, value, note, color }) {
  return (
    <div style={{ flex: 1, backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px' }}>
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '8px' }}>{title}</div>
      <div style={{ fontSize: '28px', fontWeight: '600', color: color || '#1a1916' }}>{value}</div>
      <div style={{ fontSize: '12px', color: '#aaa', marginTop: '6px' }}>{note}</div>
    </div>
  )
}

export default Dashboard