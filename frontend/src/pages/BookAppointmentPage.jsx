import { useState } from 'react'
import { developmentDoctors } from '../fixtures/developmentDoctors.js'

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']
const initialDoctors = import.meta.env.DEV ? developmentDoctors : []

export default function BookAppointmentPage({ doctors = initialDoctors }) {
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [message, setMessage] = useState('')

  const doctor = doctors.find((entry) => entry._id === doctorId)
  const payableFee = doctor
    ? (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee)
    : null

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Booking will be available when the API is connected.')
  }

  return (
    <section className="panel booking-panel">
      <h1>Book an appointment</h1>
      {import.meta.env.DEV && doctors === developmentDoctors && (
        <p className="muted">Development preview with sample doctors.</p>
      )}
      {doctors.length === 0 && <p className="muted">Doctor availability will appear when the API is connected.</p>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="doctor">Doctor</label>
        <select id="doctor" required value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
          <option value="">Select a doctor</option>
          {doctors.map((entry) => <option key={entry._id} value={entry._id}>{entry.name}</option>)}
        </select>
        <div className="field-row">
          <div>
            <label htmlFor="date">Appointment date</label>
            <input id="date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          </div>
          <div>
            <label htmlFor="time-slot">Time slot</label>
            <select id="time-slot" required value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
              <option value="">Select a time</option>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="visit-type">Visit type</label>
        <select id="visit-type" value={visitType} onChange={(event) => setVisitType(event.target.value)}>
          <option value="in-person">In-person</option>
          <option value="video">Video</option>
        </select>
        <p className="fee">Payable fee <output htmlFor="doctor visit-type" aria-live="polite">
          {payableFee === null ? 'Select a doctor' : `₹${payableFee}`}
        </output></p>
        <button type="submit">Request appointment</button>
      </form>
      <p className="feedback" role="status">{message}</p>
    </section>
  )
}
