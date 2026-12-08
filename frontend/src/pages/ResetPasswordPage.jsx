import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { API, ROUTES } from '../config/urls.js'
import AuthRoleNav from '../components/AuthRoleNav.jsx'
import FormField from '../components/FormField.jsx'
import { passwordError } from '../validation.js'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const fields = {
    password: passwordError(password),
    confirmation: !confirmation || password !== confirmation ? 'Passwords must match.' : '',
  }
  const disabled = !token || loading || !!fields.password || !!fields.confirmation

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled) return
    setError('')

    setLoading(true)
    try {
      await apiRequest(API.RESET_PASSWORD, { method: 'POST', body: { token, password } })
      navigate(ROUTES.LOGIN, { replace: true, state: { message: 'Password reset. Sign in with your new password.' } })
    } catch (failure) {
      setError([404, 501].includes(failure.status) ? 'Password recovery is not configured yet.' : failure.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel recovery-panel">
      <h1>Reset your password</h1>
      <AuthRoleNav />
      <p className="muted">Use the link sent to your account email to set a new password.</p>
      <p className="muted">Password recovery requires email delivery, which is pending for this build.</p>
      {!token && <p className="notice error" role="alert">A password reset link is required.</p>}
      <form noValidate onSubmit={handleSubmit} aria-busy={loading}>
        <FormField id="reset-password" label="New password" type="password" autoComplete="new-password" requirements
          value={password} onChange={(event) => setPassword(event.target.value)}
          onBlur={() => setTouched((previous) => ({ ...previous, password: true }))} error={touched.password ? fields.password : undefined} />
        <FormField id="reset-confirmation" label="Confirm new password" type="password" autoComplete="new-password"
          value={confirmation} onChange={(event) => setConfirmation(event.target.value)}
          onBlur={() => setTouched((previous) => ({ ...previous, confirmation: true }))} error={touched.confirmation ? fields.confirmation : undefined} />
        {error && <p className="notice error" role="alert">{error}</p>}
        <button disabled={disabled} type="submit">{loading ? 'Resetting…' : 'Reset Password'}</button>
      </form>
      <p className="auth-footer"><Link to={ROUTES.LOGIN}>Back to Login</Link></p>
    </section>
  )
}
