import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/register', { method: 'POST', body: form });
      await login(data.token); // register er por auto login
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Register</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={submit}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={change} />
        <label>Email</label>
        <input name="email" value={form.email} onChange={change} />
        <label>Password (min 8 characters)</label>
        <input name="password" type="password" value={form.password} onChange={change} />
        <br />
        <button className="btn">Register</button>
      </form>
      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
