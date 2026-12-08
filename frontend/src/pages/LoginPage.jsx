import { useState } from 'react'

export default function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Authentication will be available when the API is connected.')
  }

  function toggleRegistration() {
    setIsRegistering(!isRegistering)
    setPassword('')
    setMessage('')
  }

  return (
    <section className="panel login-panel">
      <h1>{isRegistering ? 'Create an account' : 'Log in to MediSlot'}</h1>
      <p className="muted">Book and manage your clinic appointments.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" required
          value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required
          autoComplete={isRegistering ? 'new-password' : 'current-password'}
          value={password} onChange={(event) => setPassword(event.target.value)} />
        <button type="submit">{isRegistering ? 'Register' : 'Log in'}</button>
      </form>
      <button className="secondary" type="button" onClick={toggleRegistration}>
        {isRegistering ? 'Back to log in' : 'Create an account'}
      </button>
      <p className="feedback" role="status">{message}</p>
    </section>
  )
}
