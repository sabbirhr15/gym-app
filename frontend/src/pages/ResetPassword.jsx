import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/reset/' + token, { method: 'POST', body: { password } });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Reset Password</h2>
      {error && <p className="error">{error}</p>}
      {message ? (
        <p className="success">
          {message} <Link to="/login">Login</Link>
        </p>
      ) : (
        <form onSubmit={submit}>
          <label>New password (min 8 characters)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <br />
          <button className="btn">Change password</button>
        </form>
      )}
    </div>
  );
}
