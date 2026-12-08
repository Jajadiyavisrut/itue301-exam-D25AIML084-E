import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { API, ROUTES } from '../config/urls.js'
import FormField from '../components/FormField.jsx'
import { isEmail, passwordError } from '../validation.js'

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', confirmEmail: '', phone: '', password: '', confirmPassword: '' })
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { name, email, confirmEmail, phone, password, confirmPassword } = form
  const fields = {
    name: !name.trim() && 'Enter your full name.',
    email: !isEmail(email) && 'Enter a valid email address.',
    confirmEmail: (!confirmEmail.trim() || email.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) && 'Email addresses must match.',
    phone: !/^\d{10}$/.test(phone) && 'Enter exactly 10 digits.',
    password: passwordError(password),
    confirmPassword: (!confirmPassword || password !== confirmPassword) && 'Passwords must match.',
  }
  const invalid = Object.values(fields).some(Boolean)

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading || invalid) return
    setError('')

    setLoading(true)
    try {
      const result = await apiRequest(API.REGISTER, {
        method: 'POST', body: { name: name.trim(), email: email.trim(), phone, password },
      })
      navigate(ROUTES.LOGIN, { replace: true, state: { message: result?.message || 'Account created. Sign in to continue.' } })
    } catch (failure) {
      setError(failure.status === 404 ? 'Registration is unavailable until the authentication API is connected.' : failure.message)
    } finally {
      setLoading(false)
    }
  }

  function field(name) {
    return {
      id: 'signup-' + name, value: form[name], error: touched[name] ? fields[name] : undefined,
      onBlur: () => setTouched((previous) => ({ ...previous, [name]: true })),
      onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    }
  }

  return (
    <section className="panel signup-panel">
      <h1>Create your account</h1>
      <p className="muted">Create a patient account to book and manage clinic appointments.</p>
      <form noValidate onSubmit={handleSubmit} aria-busy={loading}>
        <fieldset>
          <legend>Contact information</legend>
          <div className="field-row">
            <FormField label="Full name" autoComplete="name" {...field('name')} />
            <FormField label="Phone number" type="tel" inputMode="numeric" autoComplete="tel-national" {...field('phone')} />
            <FormField label="Email address" type="email" autoComplete="email" {...field('email')} />
            <FormField label="Confirm email address" type="email" {...field('confirmEmail')} />
          </div>
        </fieldset>
        <fieldset>
          <legend>Account password</legend>
          <div className="field-row">
            <FormField label="Password" type="password" autoComplete="new-password" requirements {...field('password')} />
            <FormField label="Confirm password" type="password" autoComplete="new-password" {...field('confirmPassword')} />
          </div>
        </fieldset>
        {error && <p className="notice error" role="alert">{error}</p>}
        <button disabled={loading || invalid} type="submit">{loading ? 'Creating account…' : 'Create Account'}</button>
      </form>
      <p className="auth-footer">Already have an account? <Link to={ROUTES.LOGIN}>Sign in</Link></p>
    </section>
  )
}
