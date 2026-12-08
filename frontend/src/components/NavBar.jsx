import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

export default function NavBar() {
  const { token, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <header className="site-header">
      <nav className="navigation" aria-label="Main navigation">
        <Link className="brand" to={token ? '/my-appointments' : '/'}>MediSlot</Link>
        <div className="nav-links">
          {token ? (
            <>
              <Link to="/book">Book appointment</Link>
              <Link to="/my-appointments">My appointments</Link>
              {role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}
              <button className="secondary" type="button" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link to="/">Log in</Link>
          )}
        </div>
      </nav>
    </header>
  )
}
