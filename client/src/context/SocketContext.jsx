import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const socketRef = useRef(null)

  useEffect(() => {
    if (!user || !user.id) return

    if (socketRef.current) {
      return
    }

    console.log('SocketContext: creating NEW socket for user', user.id)
    const newSocket = io('http://localhost:5000')
    socketRef.current = newSocket

    newSocket.on('connect', () => {
      console.log('SocketContext: socket CONNECTED, joining room', user.id)
      newSocket.emit('join', user.id)
    })

    newSocket.on('disconnect', (reason) => {
      console.log('SocketContext: socket disconnected, reason:', reason)
    })

    newSocket.on('notification', (notification) => {
      setNotifications(prev => [notification, ...prev])
      setUnreadCount(prev => prev + 1)
    })

    setSocket(newSocket)
  }, [user?.id])

  function clearUnread() {
    setUnreadCount(0)
  }

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, clearUnread }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  return useContext(SocketContext)
}