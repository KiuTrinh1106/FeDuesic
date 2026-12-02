import { Link, Outlet, useLocation } from 'react-router-dom';

const modules = {
  overview: {
    label: 'Tổng quan',
    tabs: [
      { to: '/dashboard', label: 'Dashboard & Bản đồ', matches: (path) => path.startsWith('/dashboard') },
      { to: '/reports', label: 'Báo cáo & Thống kê', matches: (path) => path.startsWith('/reports') },
    ],
  },
  partners: {
    label: 'Hợp tác quốc tế',
    tabs: [
      { to: '/partners', label: 'Đối tác', matches: (path) => path === '/partners' || path.startsWith('/partners/') },
      { to: '/agreements', label: 'MOU / MOA', matches: (path) => path.startsWith('/agreements') },
      { to: '/delegations', label: 'Đoàn khách', matches: (path) => path.startsWith('/delegations') },
    ],
  },
  admin: {
    label: 'Quản trị hệ thống',
    tabs: [
      { to: '/admin', label: 'Cấu hình phân hệ', matches: (path) => path === '/admin' },
      { to: '/admin/users', label: 'Người dùng', matches: (path) => path.startsWith('/admin/users') },
      { to: '/admin/audit-logs', label: 'Nhật ký thao tác', matches: (path) => path.startsWith('/admin/audit-logs') },
    ],
  },
};

export default function ModuleTabs({ moduleKey }) {
  const { pathname } = useLocation();
  const module = modules[moduleKey];
  const activeTab = module.tabs.find((tab) => tab.matches(pathname));

  return (
    <div className="module-hub">
      <nav className="module-tabs" aria-label={`Các mục trong ${module.label}`}>
        {module.tabs.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            className={activeTab === tab ? 'active' : undefined}
            aria-current={activeTab === tab ? 'page' : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
