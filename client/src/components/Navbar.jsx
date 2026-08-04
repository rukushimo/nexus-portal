import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'

function Navbar({ onLogout }) {
  const { user } = useAuth()
  const { unreadCount, clearUnread } = useSocket()

  return (
    <nav style={{
      backgroundColor: '#2d5be3',
      padding: '16px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <span style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
        Nexus Portal
      </span>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>

          <div
            onClick={clearUnread}
            style={{ position: 'relative', cursor: 'pointer' }}
          >
            <span style={{ fontSize: '20px' }}>🔔</span>
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-6px',
                right: '-6px',
                backgroundColor: '#e53e3e',
                color: 'white',
                fontSize: '10px',
                fontWeight: '600',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {unreadCount}
              </span>
            )}
          </div>

          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
            {user.name}
          </span>

          <button
            onClick={onLogout}
            style={{
              padding: '6px 14px',
              backgroundColor: 'rgba(255,255,255,0.15)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '6px',
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  )
}

export default Navbar