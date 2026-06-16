import type { ReactNode } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/store'
import { isAuthenticated } from '@/lib/auth'

// Pages
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import CreateLink from '@/pages/CreateLink'
import MyLinks from '@/pages/MyLinks'
import Analytics from '@/pages/Analytics'
import Settings from '@/pages/Settings'

// Components
import Layout from '@/components/Layout'

// Checks localStorage token OR Zustand persisted token
function useIsAuthed() {
  const storeToken = useAuthStore((s) => s.accessToken)
  return isAuthenticated() || !!storeToken
}

const ProtectedRoute = ({ element }: { element: ReactNode }) => {
  const authed = useIsAuthed()
  return authed ? <>{element}</> : <Navigate to="/login" replace />
}

// Redirect logged-in users away from login/register
const GuestRoute = ({ element }: { element: ReactNode }) => {
  const authed = useIsAuthed()
  return authed ? <Navigate to="/dashboard" replace /> : <>{element}</>
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes — redirect to dashboard if already logged in */}
        <Route path="/login" element={<GuestRoute element={<Login />} />} />
        <Route path="/register" element={<GuestRoute element={<Register />} />} />

        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute element={<Layout><Dashboard /></Layout>} />} />
        <Route path="/create-link" element={<ProtectedRoute element={<Layout><CreateLink /></Layout>} />} />
        <Route path="/my-links" element={<ProtectedRoute element={<Layout><MyLinks /></Layout>} />} />
        <Route path="/analytics" element={<ProtectedRoute element={<Layout><Analytics /></Layout>} />} />
        <Route path="/analytics/:urlId" element={<ProtectedRoute element={<Layout><Analytics /></Layout>} />} />
        <Route path="/settings" element={<ProtectedRoute element={<Layout><Settings /></Layout>} />} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

export default App
