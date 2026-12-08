import { useState } from 'react'
import { apiRequest } from '../api.js'
import AppointmentTable from '../components/AppointmentTable.jsx'
import { API, SECTIONS } from '../config/urls.js'
import { useDashboardData } from '../useDashboardData.js'

const paths = [API.DOCTOR_PROFILE, API.DOCTOR_APPOINTMENTS]

export default function DoctorPanel() {
  const { data, error, refresh, expireSession } = useDashboardData(paths)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [doctor, appointmentResponse] = data ? [data[0].doctor, data[1]] : []
  const appointments = appointmentResponse?.appointments ?? []
  const [today] = useState(() => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date()))

  async function update(path, body, message) {
    setPending(true)
    setFeedback(null)
    try {
      await apiRequest(path, { method: 'PATCH', body, onUnauthorized: expireSession })
      setFeedback({ message })
      refresh()
    } catch (failure) {
      setFeedback({ error: true, message: failure.message })
    } finally {
      setPending(false)
    }
  }

  const onAdvance = (id, status) => update(API.UPDATE_STATUS(id), { status }, 'Appointment status updated.')
  const onReview = (id, bookingApproval) => update(
    API.REVIEW_BOOKING(id), { bookingApproval }, bookingApproval === 'approved' ? 'Appointment approved.' : 'Appointment declined.',
  )

  return (
    <section className="dashboard">
      <h1>Doctor dashboard</h1>
      {error && <p className="notice error" role="alert">{error}</p>}
      {!data && !error && <p className="notice" role="status">Loading your doctor profile and appointments…</p>}
      {feedback && <p className={'notice ' + (feedback.error ? 'error' : 'success')}
        role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      {doctor && <>
        <section className="panel" id={SECTIONS.AVAILABILITY}>
          <h2>{doctor.name}</h2>
          <p className="muted">{doctor.specialization} · ₹{doctor.consultationFee} consultation</p>
          <div className="dashboard-actions">
            <span className={'badge ' + (doctor.isAvailable ? 'status-completed' : 'status-cancelled')}>
              {doctor.isAvailable ? 'Available' : 'Unavailable'}
            </span>
            <button className="secondary" type="button" disabled={pending}
              onClick={() => update(API.UPDATE_DOCTOR(doctor._id), { isAvailable: !doctor.isAvailable }, 'Availability updated.')}>
              {doctor.isAvailable ? 'Mark unavailable' : 'Mark available'}
            </button>
          </div>
        </section>
        <section className="panel" id={SECTIONS.APPOINTMENTS}>
          <h2>Today's appointments</h2>
          <AppointmentTable appointments={appointments.filter((item) => item.date.slice(0, 10) === today)}
            onAdvance={onAdvance} onReview={onReview} pending={pending} />
        </section>
        <section className="panel">
          <h2>Upcoming appointments</h2>
          <AppointmentTable appointments={appointments.filter((item) => item.date.slice(0, 10) > today)}
            onAdvance={onAdvance} onReview={onReview} pending={pending} />
        </section>
      </>}
    </section>
  )
}
