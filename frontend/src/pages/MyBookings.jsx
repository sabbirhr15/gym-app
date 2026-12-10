// Member 3: F6 Cancel a booking
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime } from '../utils.js';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/bookings/mine').then((d) => setBookings(d.bookings)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [user._id]);

  async function cancel(id) {
    setError('');
    setMessage('');
    try {
      await api('/bookings/' + id, { method: 'DELETE' });
      setMessage('Booking cancelled');
    } catch (e) {
      setError(e.message);
    }
    load();
  }

  return (
    <div className="card">
      <h2>My Bookings</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      {bookings.length === 0 && <p>Tomar kono booking nai.</p>}
      {bookings.map((b) => (
        <div className="row" key={b._id}>
          <span>
            <b>{b.class.title}</b> by {b.class.trainer}
            <br />
            {formatDateTime(b.class.startAt)} | Status: {b.status}
          </span>
          {b.status === 'confirmed' &&
            (b.canCancel ? (
              <button className="btn btn-danger" onClick={() => cancel(b._id)}>
                Cancel
              </button>
            ) : (
              <span>Cancel kora jabe na (1 ghonta er kom)</span>
            ))}
        </div>
      ))}
    </div>
  );
}
