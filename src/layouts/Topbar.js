import { Link } from 'react-router-dom';

export default function Topbar() {
  return (
    <header className="app-topbar">
      <div className="topbar-breadcrumb"><Link to="/dashboard">Trang chủ</Link></div>
    </header>
  );
}
