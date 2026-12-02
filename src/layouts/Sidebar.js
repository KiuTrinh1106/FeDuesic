import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USER_ROLE_LABELS, USER_ROLES } from '../utils/constants';

const links = [
  { to: '/dashboard', label: 'Dashboard & Báo cáo', active: (path) => path === '/dashboard' || path.startsWith('/reports') },
  { to: '/partners', label: 'Đối tác & MOU/MOA', active: (path) => ['/partners', '/agreements', '/delegations'].some((prefix) => path === prefix || path.startsWith(`${prefix}/`)) },
  { to: '/documents', label: 'Công văn đi', active: (path) => path.startsWith('/documents') },
  { to: '/projects', label: 'Dự án quốc tế & Nguồn vốn', active: (path) => path.startsWith('/projects') },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const initial = user?.fullName?.trim()?.charAt(0)?.toLocaleUpperCase('vi-VN') || 'U';

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">PHÒNG KH&amp;HTQT<small>Trường ĐHKT · ĐHĐN</small></div>
      <div className="sidebar-section-label">PHÂN HỆ</div>
      <nav className="sidebar-nav" aria-label="Điều hướng chính">
        {links.map((link) => <NavLink key={link.to} to={link.to} end={link.to === '/dashboard'} className={link.active(pathname) ? 'active' : undefined}>{link.label}</NavLink>)}
        {user?.role === USER_ROLES.ADMIN && <NavLink to="/admin" className={pathname.startsWith('/admin') ? 'active' : undefined}>Quản trị hệ thống</NavLink>}
      </nav>
      <div className="sidebar-user">
        <span className="user-avatar" aria-hidden="true">{initial}</span>
        <div className="user-info"><strong>{user?.fullName || user?.username}</strong><small>{USER_ROLE_LABELS[user?.role] || user?.role}</small></div>
        <button type="button" onClick={handleLogout}>Đăng xuất</button>
      </div>
    </aside>
  );
}
