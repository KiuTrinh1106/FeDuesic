import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authApi from '../features/auth/authApi';
import { setAccessToken } from '../services/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const clearSession = () => {
      setAccessToken(null);
      setToken(null);
      setUser(null);
    };
    window.addEventListener('bctn:auth-expired', clearSession);
    // TODO(BE): khôi phục phiên khi tải lại trang bằng GET /api/auth/me hoặc refresh token qua httpOnly cookie.
    return () => window.removeEventListener('bctn:auth-expired', clearSession);
  }, []);

  const login = useCallback(async (username, password) => {
    const result = await authApi.login(username, password);
    setAccessToken(result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    setAccessToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ token, user, isAuthenticated: Boolean(token && user), login, logout }), [token, user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng bên trong AuthProvider.');
  return context;
}
