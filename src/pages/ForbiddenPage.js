import { Link } from 'react-router-dom';
export default function ForbiddenPage() { return <main style={{ padding: 48, textAlign: 'center' }}><h1>Bạn không có quyền truy cập</h1><p>Liên hệ quản trị viên nếu bạn cần quyền này.</p><Link to="/">Về trang chính</Link></main>; }
