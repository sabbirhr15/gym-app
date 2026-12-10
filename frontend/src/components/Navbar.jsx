// STUB navbar (skeleton) with user switcher. Member 1 real navbar diye replace korbe.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, switchUser } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api('/stub/users').then((d) => setUsers(d.users)).catch(() => {});
  }, []);

  return (
    <nav className="navbar">
      <b>Gym</b>
      <Link to="/">Home</Link>
      <Link to="/plans">Plans</Link>
      <Link to="/classes">Classes</Link>
      <Link to="/my-bookings">My Bookings</Link>
      {user && user.role === 'admin' && <Link to="/admin/plans">Admin Plans</Link>}
      {user && user.role === 'admin' && <Link to="/admin/classes">Admin Classes</Link>}
      <span className="spacer" />
      <label>
        Stub user:{' '}
        <select value={user ? user._id : ''} onChange={(e) => switchUser(e.target.value)}>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.role})
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
