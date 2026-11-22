import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../features/auth/LoginForm';
import { canAccessPath, defaultPathForRole } from '../utils/permissions';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogin(username, password) {
    const user = await login(username, password);
    const destination = location.state?.from;
    const target = typeof destination === 'string'
      ? destination
      : destination?.pathname
        ? `${destination.pathname}${destination.search || ''}${destination.hash || ''}`
        : '/dashboard';
    navigate(canAccessPath(user?.role, target) ? target : defaultPathForRole(user?.role), { replace: true });
  }

  return <LoginForm onSubmit={handleLogin} />;
}
