import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getToken, setToken, login, logout, register, getCurrentUser } from '../lib/apiClient.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const loadUser = useCallback(() => {
    if(!getToken()) { setUser(null); setLoading(false); return; }
    setLoading(true);
    getCurrentUser()
      .then(data => setUser(data.user || data.data || data))
      .catch(()=> setUser(null))
      .finally(()=> setLoading(false));
  }, []);

  useEffect(()=> { loadUser(); }, [loadUser]);

  const handleLogin = async (email, password) => {
    setAuthError('');
    try {
      await login(email, password);
      loadUser();
      return true;
    } catch(e){
      setAuthError(e.response?.data?.message || e.message);
      return false;
    }
  };

  const handleRegister = async (payload) => {
    setAuthError('');
    try {
      await register(payload);
      return await handleLogin(payload.email, payload.password);
    } catch(e){
      setAuthError(e.response?.data?.message || e.message);
      return false;
    }
  };

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
    setToken('');
    setUser(null);
  };

  const value = { user, loading, authError, login: handleLogin, register: handleRegister, logout: handleLogout, reload: loadUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
