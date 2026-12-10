// Member 2: F3 Admin classes
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { formatDateTime, toLocalInput } from '../../utils.js';

const empty = { title: '', trainer: '', startAt: '', capacity: '' };

export default function AdminClasses() {
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/classes').then((d) => setClasses(d.classes)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      // datetime-local value ke ISO te convert kore pathai
      const body = { ...form, startAt: form.startAt ? new Date(form.startAt).toISOString() : '' };
      if (editId) await api('/classes/' + editId, { method: 'PUT', body });
      else await api('/classes', { method: 'POST', body });
      setMessage(editId ? 'Class updated' : 'Class created');
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(c) {
    setEditId(c._id);
    setForm({ title: c.title, trainer: c.trainer, startAt: toLocalInput(c.startAt), capacity: c.capacity });
  }

  async function remove(id) {
    setError('');
    setMessage('');
    try {
      await api('/classes/' + id, { method: 'DELETE' });
      setMessage('Class deleted');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="card">
        <h2>{editId ? 'Edit Class' : 'Create Class'}</h2>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <form onSubmit={submit}>
          <label>Title</label>
          <input name="title" value={form.title} onChange={change} />
          <label>Trainer</label>
          <input name="trainer" value={form.trainer} onChange={change} />
          <label>Start time (future)</label>
          <input name="startAt" type="datetime-local" value={form.startAt} onChange={change} />
          <label>Capacity (1 to 5)</label>
          <input name="capacity" type="number" value={form.capacity} onChange={change} />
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
        <h2>All Classes</h2>
        <table>
          <thead>
            <tr><th>Title</th><th>Trainer</th><th>Start (Dhaka)</th><th>Booked</th><th></th></tr>
          </thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c._id}>
                <td>{c.title}</td>
                <td>{c.trainer}</td>
                <td>{formatDateTime(c.startAt)}</td>
                <td>{c.confirmedCount} / {c.capacity}</td>
                <td>
                  <button className="btn" onClick={() => edit(c)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => remove(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
