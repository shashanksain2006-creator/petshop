import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favIds, setFavIds] = useState(new Set());

  const loadFavs = useCallback(async () => {
    try { setFavIds(new Set((await api('/favourites')).map((p) => p._id))); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    api('/auth/me').then((d) => { setUser(d.user); return loadFavs(); })
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, [loadFavs]);

  const authenticate = async (path, body) => {
    const { token, user } = await api(path, { method: 'POST', body });
    localStorage.setItem('token', token);
    setUser(user);
    loadFavs();
    return user;
  };
  const login = (b) => authenticate('/auth/login', b);
  const register = (b) => authenticate('/auth/register', b);
  const logout = () => { localStorage.removeItem('token'); setUser(null); setFavIds(new Set()); };

  const toggleFav = async (petId) => {
    const has = favIds.has(petId);
    await api(`/favourites/${petId}`, { method: has ? 'DELETE' : 'POST' });
    setFavIds((prev) => { const n = new Set(prev); has ? n.delete(petId) : n.add(petId); return n; });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, favIds, toggleFav }}>
      {children}
    </AuthContext.Provider>
  );
}
