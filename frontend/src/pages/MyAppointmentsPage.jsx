import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AppointmentCard from '../components/AppointmentCard.jsx'
import { useAuth } from '../context/useAuth.js'
import { API, ROUTES } from '../config/urls.js'

const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']
const visitTypes = ['in-person', 'video']

export default function MyAppointmentsPage() {
  const { expireSession } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [visitType, setVisitType] = useState('')
  const [pending, setPending] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function loadAppointments() {
      setLoading(true)
      setError('')
      try {
        const response = await apiRequest(API.MY_APPOINTMENTS, { signal, onUnauthorized: expireSession })
        const list = response?.appointments ?? response
        if (!Array.isArray(list)) throw new Error('Invalid appointment list')
        if (!signal.aborted) setAppointments(list)
      } catch {
        if (!signal.aborted) setError('Unable to load your appointments. Please try again.')
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }
    loadAppointments()
    return () => controller.abort()
  }, [expireSession, refresh])

  const filtered = appointments.filter((appointment) =>
    (!status || appointment.status === status) && (!visitType || appointment.visitType === visitType))

  async function handleCancel(appointmentNo) {
    const appointment = appointments.find((entry) => entry.appointmentNo === appointmentNo)
    if (!appointment || pending.includes(appointment._id)) return
    if (!window.confirm('Cancel appointment ' + appointmentNo + '?')) return
    const id = appointment._id
    setPending((ids) => [...ids, id])
    setFeedback(null)
    try {
      const response = await apiRequest(API.CANCEL_APPOINTMENT(id), {
        method: 'PATCH', onUnauthorized: expireSession,
      })
      const updated = response?.appointment ?? response
      if (updated?.status !== 'cancelled') throw new Error('MediSlot could not confirm the cancellation.')
      setAppointments((list) => list.map((entry) => entry._id === id ? { ...entry, ...updated } : entry))
      setFeedback({ message: response?.message || 'Appointment ' + appointmentNo + ' cancelled.' })
    } catch (failure) {
      setFeedback({ error: true, message: failure.message })
    } finally {
      setPending((ids) => ids.filter((pendingId) => pendingId !== id))
    }
  }

  function clearFilters() {
    setStatus('')
    setVisitType('')
  }

  return (
    <section>
      <header className="page-heading">
        <h1>My appointments</h1>
        <p className="muted">Review your bookings, check their status, or cancel an upcoming visit.</p>
      </header>
      <div className="panel filters" aria-label="Appointment filters">
        <div>
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All</option>
            {statuses.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="filter-visit">Visit type</label>
          <select id="filter-visit" value={visitType} onChange={(event) => setVisitType(event.target.value)}>
            <option value="">All</option>
            {visitTypes.map((value) => <option key={value}>{value}</option>)}
          </select>
        </div>
        <button type="button" className="secondary" disabled={!status && !visitType} onClick={clearFilters}>Clear Filters</button>
      </div>
      {feedback && <p className={'notice ' + (feedback.error ? 'error' : 'success')}
        role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      {loading && <p className="notice" role="status">Loading your appointments…</p>}
      {error && <div className="panel">
        <p className="field-error" role="alert">{error}</p>
        <button type="button" className="secondary" onClick={() => setRefresh((count) => count + 1)}>Retry</button>
      </div>}
      {!loading && !error && (filtered.length ? (
        <div className="appointment-grid">
          {filtered.map((appointment) => (
            <AppointmentCard key={appointment._id} {...appointment}
              doctorName={appointment.doctorId?.name ?? appointment.doctorName ?? 'Doctor'}
              cancelling={pending.includes(appointment._id)} onCancel={handleCancel} />
          ))}
        </div>
      ) : (
        <div className="panel">
          <p>{appointments.length ? 'No appointments match these filters.' : 'No appointments to display.'}</p>
          {appointments.length
            ? <button type="button" className="secondary" onClick={clearFilters}>Show all appointments</button>
            : <Link to={ROUTES.BOOK_APPOINTMENT}>Book an appointment</Link>}
        </div>
      ))}
    </section>
  )
}
