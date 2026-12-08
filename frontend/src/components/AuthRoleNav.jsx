import { NavLink } from 'react-router-dom'
import { ROLE_LOGIN } from '../config/urls.js'

export default function AuthRoleNav() {
  return (
    <nav className="dashboard-actions auth-roles" aria-label="Choose your sign-in role">
      <NavLink to={ROLE_LOGIN.patient} end>Patient</NavLink>
      <NavLink to={ROLE_LOGIN.doctor} end>Doctor</NavLink>
      <NavLink to={ROLE_LOGIN.admin} end>Admin</NavLink>
    </nav>
  )
}
