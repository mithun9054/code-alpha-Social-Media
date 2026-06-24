import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshMe(t) {
    if (!t) {
      setUser(null);
      return;
    }
    // token is attached via localStorage in api helper
    const data = await api.get('/api/auth/me');
    setUser(data.user);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        if (token) {
          await refreshMe(token);
        } else {
          setUser(null);
        }
      } catch (e) {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => {
    return {
      token,
      user,
      loading,
      login: (newToken) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
      },
      logout: () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      },
      refresh: async () => {
        if (!localStorage.getItem('token')) {
          setUser(null);
          return;
        }
        const data = await api.get('/api/auth/me');
        setUser(data.user);
      }
    };
  }, [token, user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

