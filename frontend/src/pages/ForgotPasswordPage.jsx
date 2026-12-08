import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { API, ROUTES } from '../config/urls.js'
import AuthRoleNav from '../components/AuthRoleNav.jsx'
import FormField from '../components/FormField.jsx'
import { isEmail } from '../validation.js'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    setError('')
    setNotice('')
    if (!isEmail(email)) {
      setFieldError('Enter a valid email address.')
      return
    }
    setFieldError('')
    setLoading(true)
    try {
      await apiRequest(API.FORGOT_PASSWORD, { method: 'POST', body: { email: email.trim() } })
      setNotice('If an account exists for this email, you will receive reset instructions.')
    } catch (failure) {
      setError([404, 501].includes(failure.status) ? 'Password recovery is not configured yet.' : failure.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel recovery-panel">
      <h1>Forgot your password?</h1>
      <AuthRoleNav />
      <p className="muted">Enter your account email to request a password reset link.</p>
      <p className="muted">Password recovery requires email delivery, which is pending for this build.</p>
      <form noValidate onSubmit={handleSubmit} aria-busy={loading}>
        <FormField id="recovery-email" label="Email address" type="email" autoComplete="email"
          value={email} onChange={(event) => setEmail(event.target.value)} error={fieldError} />
        {error && <p className="notice error" role="alert">{error}</p>}
        {notice && <p className="notice success" role="status">{notice}</p>}
        <button disabled={loading} type="submit">{loading ? 'Requesting…' : 'Request Reset Link'}</button>
      </form>
      <p className="auth-footer"><Link to={ROUTES.LOGIN}>Back to Login</Link></p>
    </section>
  )
}
