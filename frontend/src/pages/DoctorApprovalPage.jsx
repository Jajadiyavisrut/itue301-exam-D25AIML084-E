import { Link, useLocation } from 'react-router-dom'
import AuthRoleNav from '../components/AuthRoleNav.jsx'
import { ROUTES } from '../config/urls.js'

export default function DoctorApprovalPage() {
  const { state } = useLocation()
  const status = state?.approvalStatus
  const title = status === 'rejected' ? 'Application rejected'
    : status === 'pending' ? 'Application pending approval' : 'Doctor application status'
  const message = status === 'rejected'
    ? 'Contact the clinic administrator if you have questions about the decision.'
    : status === 'pending'
      ? 'An administrator must review your application before you can use the doctor dashboard.'
      : 'Sign in with your doctor credentials to check the latest decision.'

  return (
    <section className="panel recovery-panel">
      <h1>{title}</h1>
      <AuthRoleNav />
      <p>{message}</p>
      <Link to={ROUTES.DOCTOR_LOGIN}>Go to doctor sign in</Link>
    </section>
  )
}
