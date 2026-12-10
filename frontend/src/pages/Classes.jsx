// Member 3: F5 Book a class
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime } from '../utils.js';

export default function Classes() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isMember = user.role === 'member';

  const load = () => api('/bookings/classes').then((d) => setClasses(d.classes)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [user._id]);

  async function book(classId) {
    setError('');
    setMessage('');
    try {
      await api('/bookings', { method: 'POST', body: { classId } });
      setMessage('Class booked!');
    } catch (e) {
      setError(e.message);
    }
    load();
  }

  return (
    <div className="card">
      <h2>Upcoming Classes</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      {classes.length === 0 && <p>Kono upcoming class nai.</p>}
      {classes.map((c) => (
        <div className="row" key={c._id}>
          <span>
            <b>{c.title}</b> by {c.trainer}
            <br />
            {formatDateTime(c.startAt)} | Seats left: {c.seatsLeft} / {c.capacity}
          </span>
          {isMember &&
            (c.booked ? (
              <span className="success">Booked</span>
            ) : (
              <button className="btn" disabled={c.seatsLeft <= 0} onClick={() => book(c._id)}>
                {c.seatsLeft <= 0 ? 'Full' : 'Book'}
              </button>
            ))}
        </div>
      ))}
      {!isMember && <p>Admin class book korte pare na.</p>}
    </div>
  );
}
