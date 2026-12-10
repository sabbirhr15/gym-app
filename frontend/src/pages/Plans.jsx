// Member 2: F4 Buy membership + my memberships
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Plans() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [mine, setMine] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const isMember = user.role === 'member';

  async function load() {
    setPlans((await api('/plans')).plans);
    if (isMember) setMine((await api('/memberships/mine')).memberships);
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [user._id]);

  async function buy(planId) {
    setError('');
    setMessage('');
    try {
      const { membership } = await api('/memberships', { method: 'POST', body: { planId } });
      setMessage(`Membership kena hoyeche: ${membership.startDate} theke ${membership.endDate}`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="card">
        <h2>Plans</h2>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        {plans.length === 0 && <p>Kono plan nai.</p>}
        {plans.map((p) => (
          <div className="row" key={p._id}>
            <span>
              <b>{p.name}</b> - {p.durationDays} days - {p.price} Tk
            </span>
            {isMember && (
              <button className="btn" onClick={() => buy(p._id)}>
                Buy
              </button>
            )}
          </div>
        ))}
        {!isMember && <p>Admin membership kinte pare na.</p>}
      </div>

      {isMember && (
        <div className="card">
          <h2>My Memberships</h2>
          {mine.length === 0 && <p>Tomar kono membership nai.</p>}
          {mine.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mine.map((m) => (
                  <tr key={m._id}>
                    <td>{m.plan ? m.plan.name : '-'}</td>
                    <td>{m.startDate}</td>
                    <td>{m.endDate}</td>
                    <td>{m.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </>
  );
}
