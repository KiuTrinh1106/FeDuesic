export default function Spinner({ label = 'Đang tải...' }) { return <div role="status" aria-live="polite" style={{ padding: 24, color: '#718096' }}>{label}</div>; }
