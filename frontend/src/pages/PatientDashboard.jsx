import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'
import DashboardStats from '../components/DashboardStats.jsx'
import { API, ROUTES } from '../config/urls.js'
import { useAuth } from '../context/useAuth.js'
import { useDashboardData } from '../useDashboardData.js'

const paths = [API.MY_APPOINTMENTS]

export default function PatientDashboard() {
  const { user } = useAuth()
  const { data, error } = useDashboardData(paths)
  const appointments = data?.[0].appointments ?? []
  const [today] = useState(() => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date()))
  const upcoming = appointments.filter((item) => item.date.slice(0, 10) >= today
    && ['booked', 'checked-in', 'in-consultation'].includes(item.status)).length
  const recent = appointments.toSorted((left, right) =>
    (right.createdAt ?? right.date).localeCompare(left.createdAt ?? left.date)).slice(0, 3)

  return (
    <section>
      <header className="page-heading">
        <h1>Welcome, {user.name}</h1>
        <div className="dashboard-actions">
          <Link className="dashboard-button" to={ROUTES.BOOK_APPOINTMENT}>Book appointment</Link>
          <Link to={ROUTES.MY_APPOINTMENTS}>My appointments</Link>
        </div>
      </header>
      {error && <p role="alert" className="notice error">{error}</p>}
      {!data && !error && <p role="status" className="notice">Loading your dashboard…</p>}
      {data && <>
        <DashboardStats items={[
          ['Total appointments', appointments.length], ['Upcoming', upcoming],
          ['Completed', appointments.filter((item) => item.status === 'completed').length],
          ['Cancelled', appointments.filter((item) => item.status === 'cancelled').length],
        ]} />
        <h2>Recent appointments</h2>
        {appointments.length ? <div className="appointment-grid">
          {recent.map((appointment) => <AppointmentCard key={appointment._id}
            {...appointment} doctorName={appointment.doctorId?.name ?? 'Doctor'} />)}
        </div> : <p className="muted">Your appointments will appear here after booking.</p>}
      </>}
    </section>
  )
}
