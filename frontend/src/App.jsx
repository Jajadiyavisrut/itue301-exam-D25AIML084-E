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
import PatientDashboard from './pages/PatientDashboard.jsx'
import DoctorApprovalPage from './pages/DoctorApprovalPage.jsx'
import { ROUTES } from './config/urls.js'
import './App.css'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'))

function App() {
  return (
    <>
      <NavBar />
      <main className="page">
        <Routes>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
          <Route path={ROUTES.DOCTOR_LOGIN} element={<LoginPage key="doctor" role="doctor" />} />
          <Route path={ROUTES.DOCTOR_SIGNUP} element={<SignupPage key="doctor" role="doctor" />} />
          <Route path={ROUTES.DOCTOR_PENDING} element={<DoctorApprovalPage />} />
          <Route path={ROUTES.ADMIN_LOGIN} element={<LoginPage key="admin" role="admin" />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
          <Route element={<ProtectedRoute requiredRole="patient" />}>
            <Route path={ROUTES.PATIENT_DASHBOARD} element={<PatientDashboard />} />
            <Route path={ROUTES.BOOK_APPOINTMENT} element={<BookAppointmentPage />} />
            <Route path={ROUTES.MY_APPOINTMENTS} element={<MyAppointmentsPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredRole="doctor" />}>
            <Route path={ROUTES.DOCTOR_DASHBOARD} element={
              <Suspense fallback={<p className="notice" role="status">Loading doctor tools…</p>}>
                <DoctorPanel />
              </Suspense>
            } />
          </Route>
          <Route element={<ProtectedRoute requiredRole="admin" />}>
            <Route path={ROUTES.ADMIN_DASHBOARD} element={
              <Suspense fallback={<p className="notice" role="status">Loading admin tools…</p>}>
                <AdminDashboard />
              </Suspense>
            } />
          </Route>
          <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App
