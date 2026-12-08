import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet, apiPatch, apiPost, clearToken, getToken, setToken } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from a stored token on first load.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    apiGet('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const res = await apiPost('/auth/login', credentials);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  // Registration does not sign the user in: they must log in explicitly.
  const register = async (payload) => apiPost('/auth/register', payload);

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const refreshUser = async () => {
    const res = await apiGet('/auth/me');
    setUser(res.data);
    return res.data;
  };

  const updateProfile = async (payload) => {
    const res = await apiPatch('/auth/me', payload);
    setUser(res.data);
    return res.data;
  };

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, login, register, logout, refreshUser, updateProfile }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
