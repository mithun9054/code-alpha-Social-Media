import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import AuthBar from '../shared/AuthBar.js';
import { Link } from 'react-router-dom';

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');

  async function loadPosts() {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/api/posts');
      setPosts(data.posts || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function onCreatePost(e) {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await api.post('/api/posts', { content });
      setContent('');
      await loadPosts();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <AuthBar />
      <div className="container">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 style={{ margin: 0 }}>Feed</h2>
          <div className="small">{loading ? 'Loading...' : `${posts.length} posts`}</div>
        </div>

        <div className="card">
          <form onSubmit={onCreatePost}>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="What's on your mind?" rows={3} />
            <button type="submit" disabled={loading}>Post</button>
          </form>
          {error ? <div className="error" style={{ marginTop: 10 }}>{error}</div> : null}
          <div className="small" style={{ marginTop: 10 }}>
            Tip: create a post requires login.
          </div>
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
            {p.imageUrl ? (
              <img src={p.imageUrl} alt="post" style={{ maxWidth: '100%', borderRadius: 12, marginTop: 12 }} />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

