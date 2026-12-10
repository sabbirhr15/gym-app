// REAL navbar (Member 1)
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <b>Gym</b>
      <Link to="/">Home</Link>
      {user && <Link to="/plans">Plans</Link>}
      {user && <Link to="/classes">Classes</Link>}
      {user && user.role === 'member' && <Link to="/my-bookings">My Bookings</Link>}
      {user && user.role === 'admin' && <Link to="/admin/plans">Admin Plans</Link>}
      {user && user.role === 'admin' && <Link to="/admin/classes">Admin Classes</Link>}
      <span className="spacer" />
      {user ? (
        <>
          <span>
            {user.name} ({user.role})
          </span>
          <button
            className="btn btn-danger"
            style={{ margin: 0 }}
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Logout
          </button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}
