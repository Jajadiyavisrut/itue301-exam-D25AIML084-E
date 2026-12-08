const statusColors = {
  booked: { backgroundColor: '#dbeafe', color: '#1e40af' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#115e59' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#9a3412' },
  completed: { backgroundColor: '#dcfce7', color: '#166534' },
  cancelled: { backgroundColor: '#e5e7eb', color: '#374151' },
}

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, bookingApproval, fee, onCancel, cancelling = false,
}) {
  const [year, month, day] = date.slice(0, 10).split('-')
  const awaiting = status === 'booked' && bookingApproval === 'pending'

  return (
    <article className="appointment-card">
      <div className="card-heading">
        <div>
          <h2>{doctorName}</h2>
          <p className="muted">Appointment {appointmentNo}</p>
        </div>
        <span className="badge" style={statusColors[awaiting ? 'in-consultation' : status]}>
          {awaiting ? 'Awaiting approval' : bookingApproval === 'rejected' ? 'Declined' : status}
        </span>
      </div>
      <dl className="appointment-details">
        <div><dt>Date</dt><dd><time dateTime={date}>{day}/{month}/{year}</time></dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div>
          <dt>Visit type</dt>
          <dd>{visitType === 'video' ? <span className="badge video-badge">VIDEO</span> : 'In-person'}</dd>
        </div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>
      {status === 'booked' && onCancel && (
        <button className="secondary" type="button" disabled={cancelling} onClick={() => onCancel(appointmentNo)}>
          {cancelling ? 'Cancelling…' : 'Cancel'}
        </button>
      )}
    </article>
  )
}
