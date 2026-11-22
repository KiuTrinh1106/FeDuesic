import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USER_ROLE_LABELS, USER_ROLES } from '../utils/constants';

const routeNames = {
  '/dashboard': 'Dashboard & Bản đồ',
  '/partners': 'Đối tác & MOU/MOA',
  '/agreements': 'Quản lý MOU / MOA',
  '/documents': 'Công văn đi',
  '/projects': 'Dự án quốc tế & Nguồn vốn',
  '/reports': 'Báo cáo & Thống kê',
  '/admin': 'Quản trị hệ thống',
  '/admin/users': 'Quản trị người dùng',
  '/admin/audit-logs': 'Nhật ký thao tác',
};

export default function Topbar() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const currentTitle = useMemo(() => {
    const basePath = `/${location.pathname.split('/').filter(Boolean)[0] || 'dashboard'}`;
    const parts = location.pathname.split('/').filter(Boolean);
    const suffix = parts.slice(1);
    if (basePath === '/partners' && suffix[0] === 'new') return 'Thêm đối tác';
    if (basePath === '/partners' && suffix[1] === 'edit') return 'Chỉnh sửa đối tác';
    if (basePath === '/partners' && suffix.length) return 'Chi tiết đối tác';
    if (basePath === '/agreements' && suffix[0] === 'new') return 'Thêm thỏa thuận';
    if (basePath === '/agreements' && suffix[1] === 'edit') return 'Chỉnh sửa thỏa thuận';
    if (basePath === '/documents' && suffix[0] === 'new') return 'Thêm tài liệu';
    if (basePath === '/documents' && suffix[1] === 'edit') return 'Chỉnh sửa tài liệu';
    if (basePath === '/projects' && suffix[0] === 'new') return 'Thêm dự án';
    if (basePath === '/projects' && suffix[1] === 'edit') return 'Chỉnh sửa dự án';
    if (basePath === '/projects' && suffix.length) return 'Chi tiết dự án';
    if (basePath === '/admin' && suffix[0] === 'users') return 'Quản trị người dùng';
    if (basePath === '/admin' && suffix[0] === 'audit-logs') return 'Nhật ký thao tác';
    return routeNames[basePath] || 'Trang';
  }, [location.pathname]);
  const roleLabel = user?.role === USER_ROLES.ADMIN ? 'Admin · Toàn quyền hệ thống' : USER_ROLE_LABELS[user?.role] || user?.role || 'Người dùng';

  function handleSearch(event) {
    event.preventDefault();
    const value = keyword.trim();
    if (value) navigate(`/partners?keyword=${encodeURIComponent(value)}`);
  }

  return (
    <header className="app-topbar">
      <div className="topbar-breadcrumb"><Link to="/dashboard">Trang chủ</Link><span aria-hidden="true">/</span><strong>{currentTitle}</strong></div>
      <div className="topbar-actions">
        <form onSubmit={handleSearch} role="search"><input aria-label="Tìm đối tác" placeholder="Tìm đối tác..." value={keyword} onChange={(event) => setKeyword(event.target.value)} /></form>
        <span className="role-badge">{roleLabel}</span>
      </div>
    </header>
  );
}
