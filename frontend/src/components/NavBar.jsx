import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { ROLE_HOME, ROLE_LOGIN, ROUTES, SECTIONS } from '../config/urls.js'

const links = {
  patient: [
    [ROUTES.PATIENT_DASHBOARD, 'Dashboard'], [ROUTES.BOOK_APPOINTMENT, 'Book appointment'], [ROUTES.MY_APPOINTMENTS, 'My appointments'],
  ],
  doctor: [
    [ROUTES.DOCTOR_DASHBOARD, 'Doctor dashboard'],
    [ROUTES.DOCTOR_DASHBOARD + '#' + SECTIONS.APPOINTMENTS, 'Appointments'],
    [ROUTES.DOCTOR_DASHBOARD + '#' + SECTIONS.AVAILABILITY, 'Availability'],
  ],
  admin: [
    [ROUTES.ADMIN_DASHBOARD, 'Admin dashboard'],
    [ROUTES.ADMIN_DASHBOARD + '#' + SECTIONS.DOCTORS, 'Doctors'],
    [ROUTES.ADMIN_DASHBOARD + '#' + SECTIONS.PATIENTS, 'Patients'],
    [ROUTES.ADMIN_DASHBOARD + '#' + SECTIONS.APPOINTMENTS, 'Appointments'],
  ],
}

export default function NavBar() {
  const { authenticated, initializing, role, logout } = useAuth()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setPending(true)
    setError('')
    try {
      await logout()
      navigate(ROLE_LOGIN[role] ?? ROUTES.LOGIN, { replace: true })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <header className="site-header">
      <nav className="navigation" aria-label="Main navigation">
        <Link className="brand" to={ROLE_HOME[role] ?? ROUTES.LOGIN}>MediSlot</Link>
        {!initializing && <div className="nav-links">
          {authenticated ? (
            <>
              {links[role]?.map(([target, label]) => <Link key={target} to={target}>{label}</Link>)}
              <button className="secondary" type="button" disabled={pending} onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN}>Log in</Link>
              <Link to={ROUTES.SIGNUP}>Sign up</Link>
            </>
          )}
        </div>}
        {error && <p role="alert" className="field-error">{error}</p>}
      </nav>
    </header>
  )
}
