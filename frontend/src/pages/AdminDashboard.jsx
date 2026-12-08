import { useState } from 'react'
import { apiRequest } from '../api.js'
import AppointmentTable from '../components/AppointmentTable.jsx'
import DashboardStats from '../components/DashboardStats.jsx'
import { API, SECTIONS } from '../config/urls.js'
import { useDashboardData } from '../useDashboardData.js'

const paths = [API.ADMIN_DASHBOARD, API.ADMIN_DOCTORS, API.ADMIN_USERS, API.ADMIN_APPOINTMENTS]

export default function AdminDashboard() {
  const { data, error, refresh, expireSession } = useDashboardData(paths)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function update(path, method, body, message) {
    setPending(true)
    setFeedback(null)
    try {
      await apiRequest(path, { method, body, onUnauthorized: expireSession })
      setFeedback({ message })
      refresh()
      return true
    } catch (failure) {
      setFeedback({ error: true, message: failure.message })
      return false
    } finally {
      setPending(false)
    }
  }

  async function addDoctor(event) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const created = await update(API.ADMIN_DOCTORS, 'POST', {
      name: fields.get('name'),
      specialization: fields.get('specialization'),
      consultationFee: Number(fields.get('consultationFee')),
    }, 'Doctor added.')
    if (created) form.reset()
  }

  function removeAccount(path, name, type) {
    if (window.confirm('Remove ' + name + '? Existing appointments will be kept.')) {
      update(path, 'DELETE', undefined, type + ' removed.')
    }
  }

  const stats = data?.[0].stats
  const doctors = data?.[1].doctors ?? []
  const pendingDoctors = doctors.filter((doctor) => doctor.approvalStatus === 'pending')
  return (
    <section className="dashboard">
      <h1>Admin dashboard</h1>
      {error && <p className="notice error" role="alert">{error}</p>}
      {!data && !error && <p className="notice" role="status">Loading administration data…</p>}
      {feedback && <p className={'notice ' + (feedback.error ? 'error' : 'success')}
        role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      {data && <>
        <DashboardStats items={[
          ['Patients', stats.patients], ['Doctors', stats.doctors], ['Total appointments', stats.appointments],
          ['Booked', stats.booked], ['Completed', stats.completed], ['Cancelled', stats.cancelled],
        ]} />
        <section className="panel" id={SECTIONS.DOCTORS}>
          <h2>Doctor applications</h2>
          {pendingDoctors.length ? <div className="table-scroll" role="region" aria-label="Pending doctor applications" tabIndex="0">
            <table>
              <thead><tr><th>Doctor</th><th>Specialization</th><th>Registration</th><th>Fee</th><th>Decision</th></tr></thead>
              <tbody>{pendingDoctors.map((doctor) => <tr key={doctor._id}>
                <th scope="row">{doctor.name}</th><td>{doctor.specialization}</td>
                <td>{doctor.medicalRegistrationNo}</td><td>₹{doctor.consultationFee}</td>
                <td><div className="dashboard-actions">
                  <button type="button" disabled={pending}
                    onClick={() => update(API.ADMIN_REVIEW_DOCTOR(doctor._id), 'PATCH', { approvalStatus: 'approved' }, 'Doctor application approved.')}>
                    Approve
                  </button>
                  <button type="button" className="secondary" disabled={pending}
                    onClick={() => update(API.ADMIN_REVIEW_DOCTOR(doctor._id), 'PATCH', { approvalStatus: 'rejected' }, 'Doctor application rejected.')}>
                    Reject
                  </button>
                </div></td>
              </tr>)}</tbody>
            </table>
          </div> : <p className="muted">No applications are awaiting review.</p>}
        </section>
        <section className="panel">
          <h2>Doctors</h2>
          <form onSubmit={addDoctor}>
            <div className="dashboard-form">
              <div><label htmlFor="doctor-name">Doctor name</label><input id="doctor-name" name="name" required /></div>
              <div><label htmlFor="doctor-specialization">Specialization</label><input id="doctor-specialization" name="specialization" required /></div>
              <div><label htmlFor="doctor-fee">Consultation fee (₹)</label><input id="doctor-fee" name="consultationFee"
                type="number" min="100" max="5000" step="any" required /></div>
            </div>
            <button disabled={pending} type="submit">Add doctor</button>
          </form>
          {doctors.length ? <div className="table-scroll dashboard-table" role="region" aria-label="Doctor management table" tabIndex="0">
            <table>
              <thead><tr><th>Doctor</th><th>Specialization</th><th>Fee</th><th>Approval</th><th>Availability</th><th>Action</th></tr></thead>
              <tbody>{doctors.map((doctor) => <tr key={doctor._id}>
                <th scope="row">{doctor.name}</th><td>{doctor.specialization}</td><td>₹{doctor.consultationFee}</td>
                <td>{doctor.approvalStatus}</td>
                <td>{doctor.approvalStatus === 'approved' && <span className={'badge ' + (doctor.isAvailable ? 'status-completed' : 'status-cancelled')}>
                  {doctor.isAvailable ? 'Available' : 'Unavailable'}</span>}</td>
                <td><div className="dashboard-actions">{doctor.approvalStatus === 'approved' && <button className="secondary" type="button" disabled={pending}
                  onClick={() => update(API.ADMIN_UPDATE_DOCTOR(doctor._id), 'PATCH', { isAvailable: !doctor.isAvailable }, 'Availability updated.')}>
                  {doctor.isAvailable ? 'Mark unavailable' : 'Mark available'}</button>}
                  <button className="secondary" type="button" disabled={pending}
                    aria-label={'Remove doctor ' + doctor.name}
                    onClick={() => removeAccount(API.ADMIN_UPDATE_DOCTOR(doctor._id), doctor.name, 'Doctor')}>Remove</button>
                </div></td>
              </tr>)}</tbody>
            </table>
          </div> : <p className="muted">No doctor profiles yet.</p>}
        </section>
        <section className="panel" id={SECTIONS.PATIENTS}>
          <h2>Patients</h2>
          {data[2].users.length ? <div className="table-scroll" role="region" aria-label="Patients table" tabIndex="0">
            <table>
              <thead><tr><th>Patient</th><th>Email</th><th>Phone</th><th>Action</th></tr></thead>
              <tbody>{data[2].users.map((user) => <tr key={user._id}><th scope="row">{user.name}</th>
                <td>{user.email}</td><td>{user.phone ?? '—'}</td>
                <td><button className="secondary" type="button" disabled={pending}
                  aria-label={'Remove patient ' + user.name}
                  onClick={() => removeAccount(API.ADMIN_REMOVE_USER(user._id), user.name, 'Patient')}>Remove</button></td>
              </tr>)}</tbody>
            </table>
          </div> : <p className="muted">No patients yet.</p>}
        </section>
        <section className="panel" id={SECTIONS.APPOINTMENTS}>
          <h2>Appointments</h2>
          <AppointmentTable appointments={data[3].appointments} />
        </section>
      </>}
    </section>
  )
}
