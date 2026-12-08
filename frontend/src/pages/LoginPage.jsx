import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/useAuth.js'
import { API, ROLE_HOME, ROUTES } from '../config/urls.js'

const logins = { patient: API.PATIENT_LOGIN, doctor: API.DOCTOR_LOGIN, admin: API.ADMIN_LOGIN }
const titles = { patient: 'Welcome back', doctor: 'Doctor sign in', admin: 'Administrator sign in' }

export default function LoginPage({ role = 'patient' }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fields, setFields] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const identifierLabel = role === 'admin' ? 'Administrator username' : 'Email address'
  const patient = role === 'patient'
  const FormTitle = patient ? 'h2' : 'h1'

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    const nextFields = {}
    if (!email.trim()) nextFields.email = 'Enter your ' + identifierLabel.toLowerCase() + '.'
    if (!password) nextFields.password = 'Enter your password.'
    setFields(nextFields)
    setError('')
    if (Object.keys(nextFields).length) return

    setLoading(true)
    try {
      const result = await apiRequest(logins[role], { method: 'POST', body: { identifier: email.trim(), password } })
      const { user } = result ?? {}
      if (user?.role !== role) {
        throw new Error('MediSlot could not read the sign-in response.')
      }
      login(user)
      navigate(ROLE_HOME[role], { replace: true })
    } catch (failure) {
      if (role === 'doctor' && failure.approvalStatus) {
        navigate(ROUTES.DOCTOR_PENDING, { replace: true, state: { approvalStatus: failure.approvalStatus } })
      } else {
        setError(failure.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={'login-layout' + (patient ? ' landing-layout' : '')} aria-labelledby={patient ? 'landing-title' : 'login-title'}>
      {patient ? (
        <div className="login-intro landing-intro">
          <h1 id="landing-title">Clinic appointments, on your schedule.</h1>
          <p>Choose an in-person or video visit. Your doctor reviews the request, and you can follow its status online.</p>
          <Link to={ROUTES.SIGNUP} className="landing-cta">Create a patient account</Link>
          <p className="landing-staff">
            <Link to={ROUTES.DOCTOR_LOGIN}>Doctor sign in</Link>
            <Link to={ROUTES.ADMIN_LOGIN}>Administrator sign in</Link>
          </p>
        </div>
      ) : (
        <aside className="login-intro">
          <p className="auth-brand">MediSlot</p>
          <h2>{role === 'doctor' ? 'Manage your clinic visits' : 'Manage the clinic'}</h2>
          <Link to={ROUTES.LOGIN}>Back to MediSlot</Link>
        </aside>
      )}
      <div className="panel login-panel">
        <FormTitle id="login-title">{titles[role]}</FormTitle>
        {state?.message && <p className="notice success" role="status">{state.message}</p>}
        <form noValidate onSubmit={handleSubmit} aria-busy={loading}>
          <FormField id="login-email" label={identifierLabel} autoComplete="username"
            value={email} onChange={(event) => setEmail(event.target.value)} error={fields.email} />
          <FormField id="login-password" label="Password" type="password" autoComplete="current-password"
            value={password} onChange={(event) => setPassword(event.target.value)} error={fields.password} />
          <Link className="recovery-link" to={ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={loading} type="submit">{loading ? 'Signing in…' : 'Sign In'}</button>
        </form>
        {role !== 'admin' && <p className="auth-footer">
          New to MediSlot? <Link to={role === 'doctor' ? ROUTES.DOCTOR_SIGNUP : ROUTES.SIGNUP}>Create an account</Link>
        </p>}
      </div>
    </section>
  )
}
