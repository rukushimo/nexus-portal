import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const menuConfig = {
  client: [
    { label: 'Dashboard', path: '/', icon: '🏠' },
    { label: 'Projects', path: '/projects', icon: '📁' },
    { label: 'Invoices', path: '/invoices', icon: '🧾' },
    { label: 'Support', path: '/support', icon: '🎫' },
    { label: 'Messages', path: '/messages', icon: '💬' },
    { label: 'Approvals', path: '/approvals', icon: '✅' },
  ],
  staff: [
  { label: 'New Project', path: '/projects/new', icon: '➕' },
  { label: 'Projects', path: '/projects', icon: '📁' },
  { label: 'Upload Deliverable', path: '/staff', icon: '📤' },
  { label: 'Support Tickets', path: '/support', icon: '🎫' },
  { label: 'Messages', path: '/messages', icon: '💬' },
],
  admin: [
    { label: 'Dashboard', path: '/admin', icon: '📊' },
    { label: 'Projects', path: '/projects', icon: '📁' },
    { label: 'User Management', path: '/admin/users', icon: '👥' },
    { label: 'Invoice Management', path: '/admin/invoices', icon: '🧾' },
    { label: 'Support Tickets', path: '/support', icon: '🎫' },
    { label: 'Messages', path: '/messages', icon: '💬' },
    { label: 'New Project', path: '/projects/new', icon: '➕' },
  ]
}

function Sidebar() {
  const { user } = useAuth()
  const links = menuConfig[user?.role] || []

  return (
    <div style={{
      width: '220px',
      backgroundColor: '#ffffff',
      borderRight: '1px solid #e5e7eb',
      minHeight: '100vh',
      padding: '24px 12px'
    }}>
      <div style={{
  backgroundColor: '#2d5be3',
  color: 'white',
  fontSize: '11px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '1.2px',
  padding: '10px 14px',
  borderRadius: '8px',
  marginBottom: '16px'
}}>
  Main Menu
</div>

      {links.map(link => (
        <NavItem key={link.path} {...link} />
      ))}
    </div>
  )
}

function NavItem({ label, path, icon }) {
  const location = useLocation()
  const isActive = location.pathname === path
  const [hover, setHover] = useState(false)

  return (
    <Link to={path} style={{ textDecoration: 'none', display: 'block' }}>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 12px',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '14px',
          marginBottom: '3px',
          backgroundColor: isActive ? '#eef1fd' : hover ? '#f5f5f5' : 'transparent',
          color: isActive ? '#2d5be3' : '#444',
          fontWeight: isActive ? '600' : 'normal',
          transition: 'all 0.15s ease'
        }}
      >
        <span style={{ fontSize: '15px' }}>{icon}</span>
        {label}
      </div>
    </Link>
  )
}

export default Sidebar