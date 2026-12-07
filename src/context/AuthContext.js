import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authApi from '../features/auth/authApi';
import { setAccessToken } from '../services/axiosClient';
import { USER_ROLES } from '../utils/constants';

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

function userForApp(user) {
  const role = user.role || user.roleCode || user.role_code;
  return {
    ...user,
    role: role === 'SPECIALIST' ? USER_ROLES.STAFF : role,
  };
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

  const establishSession = useCallback((result) => {
    const token = result.accessToken || result.token;
    if (!token || !result.user) throw new Error('Phản hồi xác thực thiếu access token hoặc thông tin người dùng.');
    const nextSession = { token, user: userForApp(result.user) };
    setAccessToken(token);
    saveSession(nextSession);
    setSession(nextSession);
    return nextSession.user;
  }, []);

  const login = useCallback(async (username, password) => establishSession(await authApi.login(username, password)), [establishSession]);
  const register = useCallback(async (payload) => establishSession(await authApi.register(payload)), [establishSession]);

  const logout = useCallback(() => {
    setAccessToken(null);
    saveSession(null);
    setSession({ token: null, user: null });
  }, []);

  const value = useMemo(() => ({ token, user, isAuthenticated: Boolean(token && user), login, register, logout }), [token, user, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng bên trong AuthProvider.');
  return context;
}
