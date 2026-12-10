// REAL (Member 1): login na thakle /login e pathay, role na mille error dekhay
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireAuth({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <p className="error">Ei page sudhu {role} er jonno.</p>;
  return children;
}
