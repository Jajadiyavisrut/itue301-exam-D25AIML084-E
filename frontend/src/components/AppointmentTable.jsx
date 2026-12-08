const nextStatus = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' }
const actions = { 'checked-in': 'Check in', 'in-consultation': 'Start consultation', completed: 'Complete visit' }

export default function AppointmentTable({ appointments, onAdvance, pending }) {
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
            return (
              <tr key={appointment._id}>
                <th scope="row">{appointment.appointmentNo}</th>
                <td>{appointment.patientId?.name ?? '—'}</td>
                {!onAdvance && <td>{appointment.doctorId?.name ?? '—'}</td>}
                <td>{appointment.date.slice(0, 10).split('-').reverse().join('/')}</td>
                <td>{appointment.timeSlot}</td>
                <td>{appointment.visitType}</td>
                <td><span className={'badge status-' + appointment.status}>{appointment.status}</span></td>
                {onAdvance && <td>{next && <button type="button" className="secondary" disabled={!!pending}
                  onClick={() => onAdvance(appointment._id, next)}>{actions[next]}</button>}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
