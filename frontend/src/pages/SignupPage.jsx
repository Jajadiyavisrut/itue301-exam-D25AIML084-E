import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { API, ROLE_LOGIN, ROUTES } from '../config/urls.js'
import FormField from '../components/FormField.jsx'
import AuthRoleNav from '../components/AuthRoleNav.jsx'
import { isEmail, passwordError } from '../validation.js'

export default function SignupPage({ role = 'patient' }) {
  const doctor = role === 'doctor'
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', confirmEmail: '', phone: '', password: '', confirmPassword: '',
    specialization: '', medicalRegistrationNo: '', consultationFee: '',
  })
  const [touched, setTouched] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { name, email, confirmEmail, phone, password, confirmPassword } = form
  const fee = Number(form.consultationFee)
  const fields = {
    name: !name.trim() && 'Enter your full name.',
    email: !isEmail(email) && 'Enter a valid email address.',
    confirmEmail: (!confirmEmail.trim() || email.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) && 'Email addresses must match.',
    phone: !/^\d{10}$/.test(phone) && 'Enter exactly 10 digits.',
    password: passwordError(password),
    confirmPassword: (!confirmPassword || password !== confirmPassword) && 'Passwords must match.',
    ...(doctor && {
      specialization: !form.specialization.trim() && 'Enter your specialization.',
      medicalRegistrationNo: (!form.medicalRegistrationNo.trim() || form.medicalRegistrationNo.trim().length > 100)
        && 'Enter a medical registration number of up to 100 characters.',
      consultationFee: (!Number.isFinite(fee) || fee < 100 || fee > 5000) && 'Enter a fee between ₹100 and ₹5,000.',
    }),
  }
  const invalid = Object.values(fields).some(Boolean)

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading || invalid) return
    setError('')

    setLoading(true)
    try {
      const result = await apiRequest(doctor ? API.DOCTOR_REGISTER : API.REGISTER, {
        method: 'POST', body: {
          name: name.trim(), email: email.trim(), phone, password,
          ...(doctor && {
            specialization: form.specialization.trim(),
            medicalRegistrationNo: form.medicalRegistrationNo.trim(),
            consultationFee: fee,
          }),
        },
      })
      navigate(doctor ? ROUTES.DOCTOR_PENDING : ROUTES.LOGIN, {
        replace: true, state: { message: result.message, approvalStatus: result.approvalStatus },
      })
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
      <h1>{doctor ? 'Apply as a doctor' : 'Create your account'}</h1>
      <AuthRoleNav />
      <p className="muted">{doctor ? 'An administrator will review your professional details.' : 'Create a patient account to book and manage clinic appointments.'}</p>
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
        {doctor && <fieldset>
          <legend>Professional details</legend>
          <div className="field-row">
            <FormField label="Specialization" {...field('specialization')} />
            <FormField label="Medical registration number" {...field('medicalRegistrationNo')} />
            <FormField label="Consultation fee (₹)" type="number" min="100" max="5000" step="any" {...field('consultationFee')} />
          </div>
        </fieldset>}
        <fieldset>
          <legend>Account password</legend>
          <div className="field-row">
            <FormField label="Password" type="password" autoComplete="new-password" requirements {...field('password')} />
            <FormField label="Confirm password" type="password" autoComplete="new-password" {...field('confirmPassword')} />
          </div>
        </fieldset>
        {error && <p className="notice error" role="alert">{error}</p>}
        <button disabled={loading || invalid} type="submit">
          {loading ? 'Submitting…' : doctor ? 'Submit application' : 'Create Account'}
        </button>
      </form>
      <p className="auth-footer">Already have an account? <Link to={ROLE_LOGIN[role]}>Sign in</Link></p>
    </section>
  )
}
