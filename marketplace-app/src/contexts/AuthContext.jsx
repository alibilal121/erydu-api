import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem('market_user');
    if (raw) { try { setUser(JSON.parse(raw)); } catch {} }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const r = await api.post('/users/login', { email, password });
    const data = r.data || {};
    const token = data.token;
    const u = data.user;
    if (!token) throw new Error('Login failed — no token returned');
    localStorage.setItem('market_token', token);
    localStorage.setItem('market_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('market_token');
    localStorage.removeItem('market_user');
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
