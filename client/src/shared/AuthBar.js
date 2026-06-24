import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function AuthBar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  function logout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <div className="header">
      <div className="nav">
        <Link to="/">Feed</Link>
        <Link to="/explore">Explore</Link>
      </div>
      <div className="nav">
        {token ? (
          <button onClick={logout} style={{ padding: '8px 12px' }} type="button">Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </div>
  );
}

