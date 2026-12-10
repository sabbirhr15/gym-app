// STUB (skeleton). Member 1 replace korbe (login na thakle /login e pathabe).
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireAuth({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <p className="error">Kono user paoa jay nai. Backend chalu ache ar seed chalaiso to?</p>;
  if (role && user.role !== role) return <p className="error">Ei page sudhu {role} er jonno.</p>;
  return children;
}
