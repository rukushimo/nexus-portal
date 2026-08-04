import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Invoices from './pages/Invoices'
import Support from './pages/Support'
import Messages from './pages/Messages'
import Approvals from './pages/Approvals'
import Login from './pages/Login'
import { SocketProvider } from './context/SocketContext'
import StaffUpload from './pages/StaffUpload'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminInvoices from './pages/AdminInvoices'
import AddProject from './pages/AddProject'

function Layout({ children }) {
  const { logout } = useAuth()
  return (
    <div>
      <Navbar onLogout={logout} />
      <div style={{ display: 'flex' }}>
        <Sidebar />
        <div style={{
          padding: '40px',
          flex: 1,
          backgroundColor: '#f5f4f0',
          minHeight: '100vh'
        }}>
          {children}
        </div>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f5f4f0',
        fontSize: '14px',
        color: '#888'
      }}>
        Loading...
      </div>
    )
  }

  return (
  <Routes>
    <Route path="/login" element={<Login />} />

    <Route path="/" element={
      <ProtectedRoute allowedRoles={['client']}>
        <Layout><Dashboard /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/projects" element={
      <ProtectedRoute allowedRoles={['client', 'staff', 'admin']}>
        <Layout><Projects /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/invoices" element={
      <ProtectedRoute allowedRoles={['client', 'staff', 'admin']}>
        <Layout><Invoices /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/support" element={
      <ProtectedRoute allowedRoles={['client', 'staff', 'admin']}>
        <Layout><Support /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/messages" element={
      <ProtectedRoute allowedRoles={['client', 'staff', 'admin']}>
        <Layout><Messages /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/approvals" element={
      <ProtectedRoute allowedRoles={['client']}>
        <Layout><Approvals /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/staff" element={
      <ProtectedRoute allowedRoles={['staff', 'admin']}>
        <Layout><StaffUpload /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/admin" element={
      <ProtectedRoute allowedRoles={['admin']}>
        <Layout><AdminDashboard /></Layout>
      </ProtectedRoute>
    } />

    <Route path="/admin/users" element={
      <ProtectedRoute allowedRoles={['admin']}>
        <Layout><AdminUsers /></Layout>
      </ProtectedRoute>
    } />
    <Route path="/admin/invoices" element={
  <ProtectedRoute allowedRoles={['admin']}>
    <Layout><AdminInvoices /></Layout>
  </ProtectedRoute>
} />
<Route path="/projects/new" element={
  <ProtectedRoute allowedRoles={['staff', 'admin']}>
    <Layout><AddProject /></Layout>
  </ProtectedRoute>
} />

    <Route path="*" element={<Navigate to="/login" />} />
  </Routes>
)
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App