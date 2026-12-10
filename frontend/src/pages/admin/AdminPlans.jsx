// Member 2: F3 Admin plans
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

const empty = { name: '', durationDays: '', price: '' };

export default function AdminPlans() {
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/plans').then((d) => setPlans(d.plans)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editId) await api('/plans/' + editId, { method: 'PUT', body: form });
      else await api('/plans', { method: 'POST', body: form });
      setMessage(editId ? 'Plan updated' : 'Plan created');
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(p) {
    setEditId(p._id);
    setForm({ name: p.name, durationDays: p.durationDays, price: p.price });
  }

  async function remove(id) {
    setError('');
    setMessage('');
    try {
      await api('/plans/' + id, { method: 'DELETE' });
      setMessage('Plan deleted');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="card">
        <h2>{editId ? 'Edit Plan' : 'Create Plan'}</h2>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <form onSubmit={submit}>
          <label>Name</label>
          <input name="name" value={form.name} onChange={change} />
          <label>Duration (days, 7 to 365)</label>
          <input name="durationDays" type="number" value={form.durationDays} onChange={change} />
          <label>Price (greater than 0)</label>
          <input name="price" type="number" value={form.price} onChange={change} />
          <br />
          <button className="btn">{editId ? 'Update' : 'Create'}</button>
          {editId && (
            <button type="button" className="btn" onClick={() => { setEditId(null); setForm(empty); }}>
              Cancel edit
            </button>
          )}
        </form>
      </div>
      <div className="card">
        <h2>All Plans</h2>
        <table>
          <thead>
            <tr><th>Name</th><th>Days</th><th>Price</th><th></th></tr>
          </thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.durationDays}</td>
                <td>{p.price}</td>
                <td>
                  <button className="btn" onClick={() => edit(p)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => remove(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
