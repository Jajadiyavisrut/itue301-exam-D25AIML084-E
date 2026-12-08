const nextStatus = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' }
const actions = { 'checked-in': 'Check in', 'in-consultation': 'Start consultation', completed: 'Complete visit' }

export default function AppointmentTable({ appointments, onAdvance, onReview, pending }) {
  if (!appointments.length) return <p className="muted">No appointments to display.</p>
  return (
    <div className="table-scroll" role="region" aria-label="Appointments table" tabIndex="0">
      <table>
        <thead>
          <tr><th>Appointment</th><th>Patient</th>{!onAdvance && <th>Doctor</th>}<th>Date</th><th>Time</th>
            <th>Visit type</th><th>Status</th>{onAdvance && <th>Action</th>}</tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => {
            const next = nextStatus[appointment.status]
            const awaiting = appointment.bookingApproval === 'pending' && appointment.status === 'booked'
            const declined = appointment.bookingApproval === 'rejected'
            return (
              <tr key={appointment._id}>
                <th scope="row">{appointment.appointmentNo}</th>
                <td>{appointment.patientId?.name ?? '—'}</td>
                {!onAdvance && <td>{appointment.doctorId?.name ?? '—'}</td>}
                <td>{appointment.date.slice(0, 10).split('-').reverse().join('/')}</td>
                <td>{appointment.timeSlot}</td>
                <td>{appointment.visitType}</td>
                <td><span className={'badge status-' + (awaiting ? 'in-consultation' : appointment.status)}>
                  {awaiting ? 'Awaiting approval' : declined ? 'Declined' : appointment.status}
                </span></td>
                {onAdvance && <td>{awaiting && onReview ? (
                  <div className="dashboard-actions">
                    <button type="button" disabled={!!pending} onClick={() => onReview(appointment._id, 'approved')}>Approve</button>
                    <button type="button" className="secondary" disabled={!!pending}
                      onClick={() => onReview(appointment._id, 'rejected')}>Decline</button>
                  </div>
                ) : next && !awaiting && <button type="button" className="secondary" disabled={!!pending}
                  onClick={() => onAdvance(appointment._id, next)}>{actions[next]}</button>}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
