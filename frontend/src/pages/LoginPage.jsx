import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/useAuth.js'
import { isEmail } from '../validation.js'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fields, setFields] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    const nextFields = {}
    if (!isEmail(email)) nextFields.email = 'Enter a valid email address.'
    if (!password) nextFields.password = 'Enter your password.'
    setFields(nextFields)
    setError('')
    if (Object.keys(nextFields).length) return

    setLoading(true)
    try {
      const result = await apiRequest('/auth/login', { method: 'POST', body: { email: email.trim(), password } })
      const { user, token, role = user?.role } = result ?? {}
      if (!user || !token || !['patient', 'doctor'].includes(role)) {
        throw new Error('MediSlot could not read the sign-in response.')
      }
      login({ user, token, role })
      navigate(role === 'doctor' ? '/doctor' : '/book', { replace: true })
    } catch (failure) {
      setError(failure.status === 404 ? 'Sign-in is unavailable until the authentication API is connected.' : failure.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="login-layout" aria-labelledby="login-title">
      <aside className="login-intro">
        <p className="auth-brand">MediSlot</p>
        <h2>Your clinic appointments in one place</h2>
        <p>Book an in-person or video visit and keep track of your upcoming appointments.</p>
      </aside>
      <div className="panel login-panel">
        <h1 id="login-title">Welcome back</h1>
        <p className="muted">Sign in with your email address.</p>
        {state?.message && <p className="notice success" role="status">{state.message}</p>}
        <form noValidate onSubmit={handleSubmit} aria-busy={loading}>
          <FormField id="login-email" label="Email address" type="email" autoComplete="username"
            value={email} onChange={(event) => setEmail(event.target.value)} error={fields.email} />
          <FormField id="login-password" label="Password" type="password" autoComplete="current-password"
            value={password} onChange={(event) => setPassword(event.target.value)} error={fields.password} />
          <Link className="recovery-link" to="/forgot-password">Forgot password?</Link>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={loading} type="submit">{loading ? 'Signing in…' : 'Sign In'}</button>
        </form>
        <p className="auth-footer">New to MediSlot? <Link to="/signup">Create an account</Link></p>
      </div>
    </section>
  )
}
