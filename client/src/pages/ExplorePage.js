import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import AuthBar from '../shared/AuthBar.js';
import { Link } from 'react-router-dom';

export default function ExplorePage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const data = await api.get('/api/users');
      setUsers(data.users || []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <AuthBar />
      <div className="container">
        <h2>Discover users</h2>
        {error ? <div className="error">{error}</div> : null}
        {users.map((u) => (
          <div className="card" key={u.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div>
                <Link to={`/profile/${u.id}`}>@{u.username}</Link>
                <div className="small" style={{ marginTop: 6 }}>{u.bio || 'No bio yet.'}</div>
              </div>
              {u.avatarUrl ? (
                <img src={u.avatarUrl} alt="avatar" style={{ width: 48, height: 48, borderRadius: 12 }} />
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

