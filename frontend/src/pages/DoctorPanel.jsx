import { useState } from 'react'
import { apiRequest } from '../api.js'
import AppointmentTable from '../components/AppointmentTable.jsx'
import { API, SECTIONS } from '../config/urls.js'
import { useDashboardData } from '../useDashboardData.js'

const paths = [API.DOCTOR_PROFILE, API.DOCTOR_APPOINTMENTS]
const halfHours = Array.from({ length: 48 }, (_, index) =>
  String(Math.floor(index / 2)).padStart(2, '0') + (index % 2 ? ':30' : ':00'))
const closingTimes = [...halfHours.slice(1), '24:00']

export default function DoctorPanel() {
  const { data, error, refresh, expireSession } = useDashboardData(paths)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [doctor, appointmentResponse] = data ? [data[0].doctor, data[1]] : []
  const hours = doctor?.workingHours ?? { start: '09:00', end: '13:00' }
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

  function saveHours(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const start = fields.get('start')
    const end = fields.get('end')
    if (start >= end) {
      setFeedback({ error: true, message: 'Closing time must be later than opening time.' })
      return
    }
    update(API.UPDATE_DOCTOR(doctor._id), { workingHours: { start, end } }, 'Booking hours updated.')
  }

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
          <form onSubmit={saveHours} key={hours.start + hours.end}>
            <div className="field-row">
              <div>
                <label htmlFor="doctor-opening">Opening time</label>
                <select id="doctor-opening" name="start" defaultValue={hours.start} disabled={pending}>
                  {halfHours.map(time => <option key={time}>{time}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="doctor-closing">Closing time</label>
                <select id="doctor-closing" name="end" defaultValue={hours.end} disabled={pending}>
                  {closingTimes.map(time => <option key={time}>{time}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" disabled={pending}>Save booking hours</button>
          </form>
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
