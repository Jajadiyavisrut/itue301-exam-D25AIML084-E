import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'

export default function MyAppointmentsPage({ appointments = [], onCancel }) {
  const [message, setMessage] = useState('')

  function handleCancel(appointmentNo) {
    if (onCancel) {
      onCancel(appointmentNo)
    } else {
      setMessage('Cancellation will be available when the API is connected.')
    }
  }

  return (
    <section>
      <h1>My appointments</h1>
      {appointments.length === 0 ? (
        <div className="panel">
          <p>No appointments to display.</p>
          <Link to="/book">Book an appointment</Link>
        </div>
      ) : (
        <div className="appointment-grid">
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment.appointmentNo} {...appointment} onCancel={handleCancel} />
          ))}
        </div>
      )}
      <p className="feedback" role="status">{message}</p>
    </section>
  )
}
