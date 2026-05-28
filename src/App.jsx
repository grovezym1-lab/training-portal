import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Trainings from './pages/Trainings.jsx'
import TrainingDetail from './pages/TrainingDetail.jsx'
import Calendar from './pages/Calendar.jsx'
import Quiz from './pages/Quiz.jsx'
import Admin from './pages/Admin.jsx'

function Protected({ children, role }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <div className="p-12 text-muted">Loading…</div>
  if (!session) return <Navigate to="/login" replace />
  if (role && profile?.role !== role && profile?.role !== 'admin') {
    return <Navigate to="/" replace />
  }
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Protected><Layout /></Protected>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trainings" element={<Trainings />} />
          <Route path="/trainings/:id" element={<TrainingDetail />} />
          <Route path="/trainings/:id/quiz" element={<Quiz />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
