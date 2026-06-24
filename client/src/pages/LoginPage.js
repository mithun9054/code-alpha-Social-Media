import React, { useState } from 'react';
import { api } from '../api/client.js';
import AuthBar from '../shared/AuthBar.js';
import { useNavigate, Link } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <AuthBar />
      <div className="container">
        <div className="card">
          <h2>Login</h2>
          <form onSubmit={onSubmit}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
            <button disabled={loading} type="submit">Login</button>
          </form>
          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}
          <div className="small" style={{ marginTop: 10 }}>
            No account? <Link to="/register">Register</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

