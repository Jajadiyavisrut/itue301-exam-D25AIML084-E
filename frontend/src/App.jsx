import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import BookAppointmentPage from './pages/BookAppointmentPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import './App.css'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'))

function App() {
  return (
    <>
      <NavBar />
      <main className="page">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route element={<ProtectedRoute requiredRole="patient" />}>
            <Route path="/book" element={<BookAppointmentPage />} />
            <Route path="/my-appointments" element={<MyAppointmentsPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredRole="doctor" />}>
            <Route path="/doctor" element={
              <Suspense fallback={<p className="notice" role="status">Loading doctor tools…</p>}>
                <DoctorPanel />
              </Suspense>
            } />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App
