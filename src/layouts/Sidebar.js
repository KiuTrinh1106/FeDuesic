import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USER_ROLE_LABELS, USER_ROLES } from '../utils/constants';

const links = [
  { to: '/dashboard', label: 'Dashboard & Bản đồ' },
  { to: '/partners', label: 'Quản lý đối tác' },
  { to: '/delegations', label: 'Đoàn khách đến' },
  { to: '/agreements', label: 'Quản lý MOU / MOA' },
  { to: '/documents', label: 'Công văn đi' },
  { to: '/projects', label: 'Dự án quốc tế & Nguồn vốn' },
  { to: '/reports', label: 'Báo cáo & Thống kê' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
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
        {links.map((link) => <NavLink key={link.to} to={link.to}>{link.label}</NavLink>)}
        {user?.role === USER_ROLES.ADMIN && <><NavLink to="/admin" end>Quản trị hệ thống</NavLink><NavLink to="/admin/users">Quản trị người dùng</NavLink><NavLink to="/admin/audit-logs">Nhật ký thao tác</NavLink></>}
      </nav>
      <div className="sidebar-user">
        <span className="user-avatar" aria-hidden="true">{initial}</span>
        <div className="user-info"><strong>{user?.fullName || user?.username}</strong><small>{USER_ROLE_LABELS[user?.role] || user?.role}</small></div>
        <button type="button" onClick={handleLogout}>Đăng xuất</button>
      </div>
    </aside>
  );
}
