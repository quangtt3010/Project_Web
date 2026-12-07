import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { clearStoredTokens, getStoredTokens, setStoredTokens } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const { accessToken, refreshToken } = getStoredTokens();
    if (!accessToken && !refreshToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
    } catch {
      clearStoredTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
    const onExpired = () => {
      clearStoredTokens();
      setUser(null);
    };
    window.addEventListener('auth:session-expired', onExpired);
    return () => window.removeEventListener('auth:session-expired', onExpired);
  }, [loadCurrentUser]);

  const login = useCallback(async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    const { user: u, accessToken, refreshToken } = res.data.data;
    setStoredTokens({ accessToken, refreshToken });
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { user: u, accessToken, refreshToken } = res.data.data;
    setStoredTokens({ accessToken, refreshToken });
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    const { refreshToken } = getStoredTokens();
    try {
      await api.post('/auth/logout', { refreshToken });
    } catch {
      // ignore
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  }, []);

  const becomeOwner = useCallback(async () => {
    const res = await api.post('/auth/become-owner');
    const updated = res.data.data.user;
    setUser(updated);
    return updated;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      becomeOwner,
      setUser,
    }),
    [user, loading, login, register, logout, becomeOwner]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
