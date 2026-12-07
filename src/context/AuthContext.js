import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authApi from '../features/auth/authApi';
import { setAccessToken } from '../services/axiosClient';

const AuthContext = createContext(null);
const SESSION_STORAGE_KEY = 'due-htqt:auth-session';

function readStoredSession() {
  try {
    const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) return { token: null, user: null };
    const session = JSON.parse(stored);
    if (!session?.token || !session?.user) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return { token: null, user: null };
    }
    setAccessToken(session.token);
    return { token: session.token, user: session.user };
  } catch (_) {
    return { token: null, user: null };
  }
}

function saveSession(session) {
  try {
    if (session?.token && session?.user) window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (_) { /* Nếu storage bị chặn, phiên vẫn hoạt động cho đến khi tải lại trang. */ }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);
  const { token, user } = session;

  useEffect(() => {
    const clearSession = () => {
      setAccessToken(null);
      saveSession(null);
      setSession({ token: null, user: null });
    };
    window.addEventListener('bctn:auth-expired', clearSession);
    // TODO(BE): xác thực phiên đã khôi phục với backend qua /auth/me hoặc refresh token cookie.
    return () => window.removeEventListener('bctn:auth-expired', clearSession);
  }, []);

  const login = useCallback(async (username, password) => {
    const result = await authApi.login(username, password);
    setAccessToken(result.token);
    const nextSession = { token: result.token, user: result.user };
    saveSession(nextSession);
    setSession(nextSession);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    setAccessToken(null);
    saveSession(null);
    setSession({ token: null, user: null });
  }, []);

  const value = useMemo(() => ({ token, user, isAuthenticated: Boolean(token && user), login, logout }), [token, user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng bên trong AuthProvider.');
  return context;
}
