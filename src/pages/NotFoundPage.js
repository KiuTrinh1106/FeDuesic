import { Link } from 'react-router-dom';
export default function NotFoundPage() { return <main style={{ padding: 48, textAlign: 'center' }}><h1>Không tìm thấy trang</h1><p>Đường dẫn này không tồn tại.</p><Link to="/">Về trang chính</Link></main>; }
