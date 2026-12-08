import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { useAuth } from '../context/useAuth.js'
import { API, ROUTES } from '../config/urls.js'

const isAvailable = (doctor) => (doctor.isAvailable ?? doctor.available) === true

function today() {
  const now = new Date()
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
}

export default function BookAppointmentPage() {
  const { expireSession } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [doctorLoading, setDoctorLoading] = useState(true)
  const [doctorError, setDoctorError] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function loadDoctors() {
      try {
        const response = await apiRequest(API.DOCTORS, { signal, onUnauthorized: expireSession })
        const list = response?.doctors ?? response
        if (!Array.isArray(list)) throw new Error('MediSlot could not read the doctor list.')
        if (!signal.aborted) setDoctors(list)
      } catch (failure) {
        if (!signal.aborted) setDoctorError(failure.message)
      } finally {
        if (!signal.aborted) setDoctorLoading(false)
      }
    }
    loadDoctors()
    return () => controller.abort()
  }, [expireSession])

  const doctor = doctors.find((entry) => entry._id === doctorId)
  const timeSlots = doctor?.timeSlots ?? []
  const payableFee = doctor
    ? (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee)
    : null
  const earliestDate = today()
  const dateLabel = date ? date.split('-').reverse().join('/') : 'Select a date'

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    setError('')
    setConfirmation(null)
    if (!doctor || !isAvailable(doctor) || !date || date < earliestDate || !timeSlots.includes(timeSlot)) {
      setError('Select an available doctor, a current or future date, and a valid time slot.')
      return
    }
    setSubmitting(true)
    try {
      const response = await apiRequest(API.BOOK_APPOINTMENT, {
        method: 'POST', body: { doctorId, date, timeSlot, visitType }, onUnauthorized: expireSession,
      })
      const appointment = response?.appointment ?? response
      if (!appointment?.appointmentNo || appointment.fee == null) {
        throw new Error('MediSlot could not read the booking confirmation. Check My Appointments before retrying.')
      }
      setConfirmation(appointment)
      setTimeSlot('')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section>
      <header className="page-heading">
        <h1>Book an appointment</h1>
        <p className="muted">Choose an available doctor and a time that works for you.</p>
      </header>
      {confirmation && <div className="notice success" role="status">
        Request {confirmation.appointmentNo} sent for doctor approval. Fee ₹{confirmation.fee}.{' '}
        <Link to={ROUTES.MY_APPOINTMENTS}>Go to My Appointments</Link>
      </div>}
      <form className="booking-layout" onSubmit={handleSubmit} aria-busy={doctorLoading || submitting}>
        <div className="panel">
          <h2>Visit details</h2>
          {doctorLoading && <p className="notice" role="status">Loading doctors…</p>}
          {doctorError && <p className="notice error" role="alert">{doctorError}</p>}
          {!doctorLoading && !doctorError && !doctors.some(isAvailable) && <p className="muted">No doctors are currently available.</p>}
          <label htmlFor="doctor">Doctor</label>
          <select id="doctor" required disabled={doctorLoading || !!doctorError} value={doctorId}
            onChange={(event) => {
              setDoctorId(event.target.value)
              setTimeSlot('')
            }}>
            <option value="">Select a doctor</option>
            {doctors.map((entry) => <option key={entry._id} value={entry._id} disabled={!isAvailable(entry)}>
              {entry.name} · {entry.specialization} · ₹{entry.consultationFee} · {isAvailable(entry) ? 'Available' : 'Unavailable'}
            </option>)}
          </select>
          <div className="field-row">
            <div>
              <label htmlFor="date">Appointment date</label>
              <input id="date" type="date" min={earliestDate} required value={date}
                onChange={(event) => setDate(event.target.value)} />
            </div>
            <div>
              <label htmlFor="time-slot">Time slot</label>
              <select id="time-slot" required disabled={!timeSlots.length} value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
                <option value="">Select a time</option>
                {timeSlots.map((slot) => <option key={slot}>{slot}</option>)}
              </select>
            </div>
          </div>
          <label htmlFor="visit-type">Visit type</label>
          <select id="visit-type" value={visitType} onChange={(event) => setVisitType(event.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </div>
        <div className="panel booking-summary">
          <h2>Booking summary</h2>
          <dl>
            <div><dt>Doctor</dt><dd>{doctor?.name ?? 'Select a doctor'}</dd></div>
            {doctor && <div><dt>Specialization</dt><dd>{doctor.specialization}</dd></div>}
            <div><dt>Date</dt><dd>{dateLabel}</dd></div>
            <div><dt>Time</dt><dd>{timeSlot || 'Select a time'}</dd></div>
            <div><dt>Visit type</dt><dd>{visitType === 'video' ? 'Video' : 'In-person'}</dd></div>
          </dl>
          <p className="fee">Payable fee <output htmlFor="doctor visit-type" aria-live="polite">
            {payableFee === null ? '—' : '₹' + payableFee}
          </output></p>
          {error && <p className="notice error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={submitting || !doctor || doctorLoading} type="submit">
            {submitting ? 'Sending request…' : 'Request appointment'}
          </button>
        </div>
      </form>
    </section>
  )
}
