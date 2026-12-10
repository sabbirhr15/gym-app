// SHARED page: keu edit korbe na.
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h2>Gym Membership and Class Booking</h2>
      {user ? (
        <p>
          Welcome, <b>{user.name}</b> ({user.role}).
        </p>
      ) : (
        <p>
          Please <Link to="/login">login</Link> or <Link to="/register">register</Link>.
        </p>
      )}
      <p>Plan kino: <Link to="/plans">Plans</Link> | Class book koro: <Link to="/classes">Classes</Link></p>
    </div>
  );
}
