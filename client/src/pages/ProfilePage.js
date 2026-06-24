import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import AuthBar from '../shared/AuthBar.js';
import { Link, useParams } from 'react-router-dom';

export default function ProfilePage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const u = await api.get(`/api/users/${id}`);
      setUser(u.user);
      setBio(u.user.bio || '');

      const p = await api.get(`/api/posts/user/${id}`);
      setPosts(p.posts || []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function onSave(e) {
    e.preventDefault();
    try {
      await api.put(`/api/users/${id}`, { bio });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <AuthBar />
      <div className="container">
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <h2 style={{ margin: 0 }}>@{user?.username || '...'}</h2>
            <Link to="/explore">Explore users</Link>
          </div>
          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}
          {user ? (
            <>
              <div className="small" style={{ marginTop: 10 }}>{user.email}</div>
              <div style={{ marginTop: 12, whiteSpace: 'pre-wrap' }}>{user.bio}</div>
            </>
          ) : null}
        </div>

        <div className="card">
          <h3>Update bio</h3>
          <form onSubmit={onSave}>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            <button type="submit">Save</button>
          </form>
          <div className="small" style={{ marginTop: 10 }}>Saving requires JWT + matching user id.</div>
        </div>

        {posts.map((p) => (
          <div className="card" key={p.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div>
                <Link to={`/profile/${p.author.id}`}>@{p.author.username}</Link>
              </div>
              <div className="small">{new Date(p.createdAt).toLocaleString()}</div>
            </div>
            <div style={{ marginTop: 10, whiteSpace: 'pre-wrap' }}>{p.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

