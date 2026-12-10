import { useState } from 'react';
import { api } from '../api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      setResult(await api('/auth/forgot', { method: 'POST', body: { email } }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>Forgot Password</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={submit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
        <br />
        <button className="btn">Get reset link</button>
      </form>
      {result && (
        <div className="success" style={{ marginTop: 12 }}>
          <p>{result.message}</p>
          <p>
            Link (30 second er moddhe use koro): <a href={result.resetLink}>{result.resetLink}</a>
          </p>
        </div>
      )}
    </div>
  );
}
