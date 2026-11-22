import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import formatDate from '../utils/formatDate';

const periods = {
  month: { label: '30 ngày qua', partners: 4, agreements: 2, projects: 1, activity: [3, 5, 4, 7, 6, 9, 8, 11, 9, 13, 12, 15] },
  quarter: { label: '90 ngày qua', partners: 11, agreements: 6, projects: 3, activity: [4, 6, 5, 8, 7, 10, 8, 12, 11, 14, 13, 17] },
  year: { label: 'Năm 2026', partners: 26, agreements: 14, projects: 8, activity: [5, 8, 7, 10, 9, 13, 11, 16, 14, 18, 17, 22] },
};

const countryData = [
  { name: 'Nhật Bản', code: 'JP', count: 12, share: 82, color: '#2c6da8' },
  { name: 'Hàn Quốc', code: 'KR', count: 9, share: 67, color: '#4c8cbf' },
  { name: 'Hoa Kỳ', code: 'US', count: 7, share: 52, color: '#76a8ce' },
  { name: 'Đức', code: 'DE', count: 5, share: 38, color: '#9dbfda' },
  { name: 'Khác', code: '••', count: 8, share: 59, color: '#c1d5e6' },
];

const expiringItems = [
  { id: 1, partner: 'Đại học Sakura', type: 'MOU', reference: 'DUE-SAK-2023-014', expires: '2026-12-05', days: 13 },
  { id: 2, partner: 'Hanseong Institute of Technology', type: 'MOA', reference: 'DUE-HIT-2024-006', expires: '2026-12-19', days: 27 },
  { id: 3, partner: 'Pacific Coast University', type: 'MOU', reference: 'DUE-PCU-2024-021', expires: '2027-01-08', days: 47 },
];

function Icon({ name }) {
  const paths = {
    partners: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6V20" /></>,
    agreement: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></>,
    project: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M8 6V4h8v2M3 11h18M10 11v2h4v-2" /></>,
    alert: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function TrendChart({ values }) {
  const max = Math.max(...values);
  const points = values.map((value, index) => `${18 + index * 30},${102 - (value / max) * 74}`).join(' ');
  const area = `18,105 ${points} 348,105`;
  return <div className="dashboard-chart-wrap">
    <svg className="dashboard-trend-chart" viewBox="0 0 366 126" role="img" aria-label="Biểu đồ hoạt động hợp tác theo tháng">
      {[28, 53, 78, 103].map((y) => <line key={y} x1="18" x2="350" y1={y} y2={y} className="dashboard-chart-grid" />)}
      <polygon points={area} className="dashboard-chart-area" />
      <polyline points={points} className="dashboard-chart-line" />
      {values.map((value, index) => <circle key={index} cx={18 + index * 30} cy={102 - (value / max) * 74} r="2.8" className="dashboard-chart-point" />)}
    </svg>
    <div className="dashboard-chart-months"><span>T1</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>T8</span><span>T9</span><span>T10</span><span>T11</span><span>T12</span></div>
  </div>;
}

export default function DashboardPage() {
  const [period, setPeriod] = useState('year');
  const data = periods[period];
  const today = useMemo(() => new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date()), []);

  return <section className="dashboard-page">
    <header className="dashboard-heading">
      <div><p className="partners-eyebrow">TỔNG QUAN HỢP TÁC QUỐC TẾ</p><h1>Dashboard</h1><p className="partners-subtitle">Theo dõi nhanh đối tác, thỏa thuận và dự án của Phòng KH&amp;HTQT.</p></div>
      <div className="dashboard-heading-meta"><span className="dashboard-today"><Icon name="calendar" />{today}</span><span className="dashboard-demo-label"><span />Dữ liệu trình diễn</span></div>
    </header>

    <div className="dashboard-toolbar">
      <div><strong>Tổng quan hoạt động</strong><span>Số liệu minh họa · {data.label}</span></div>
      <label className="dashboard-period"><span className="visually-hidden">Chọn khoảng thời gian</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option value="month">30 ngày qua</option><option value="quarter">90 ngày qua</option><option value="year">Năm 2026</option></select></label>
    </div>

    <div className="dashboard-stat-grid">
      <Link className="dashboard-stat-card" to="/partners"><span className="dashboard-stat-icon blue"><Icon name="partners" /></span><span className="dashboard-stat-copy"><small>Tổng đối tác</small><strong>41</strong><em><b>+{data.partners}</b> đối tác mới · {data.label}</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
      <Link className="dashboard-stat-card" to="/agreements"><span className="dashboard-stat-icon green"><Icon name="agreement" /></span><span className="dashboard-stat-copy"><small>MOU / MOA còn hiệu lực</small><strong>28</strong><em><b>+{data.agreements}</b> thỏa thuận mới · {data.label}</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
      <Link className="dashboard-stat-card" to="/agreements"><span className="dashboard-stat-icon amber"><Icon name="alert" /></span><span className="dashboard-stat-copy"><small>Sắp hết hạn trong 90 ngày</small><strong>3</strong><em className="dashboard-warning-text">Cần theo dõi và xử lý</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
      <Link className="dashboard-stat-card" to="/projects"><span className="dashboard-stat-icon violet"><Icon name="project" /></span><span className="dashboard-stat-copy"><small>Dự án đang triển khai</small><strong>7</strong><em><b>+{data.projects}</b> dự án mới · {data.label}</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
    </div>

    <div className="dashboard-main-grid">
      <article className="dashboard-panel dashboard-trend-panel">
        <header className="dashboard-panel-heading"><div><h2>Hoạt động hợp tác</h2><p>Số đối tác mới được ghi nhận theo tháng</p></div><span className="dashboard-panel-badge">Năm 2026</span></header>
        <TrendChart values={data.activity} />
        <div className="dashboard-chart-legend"><span><i />Đối tác mới</span><strong>+{data.partners}<small> trong kỳ</small></strong></div>
      </article>

      <article className="dashboard-panel dashboard-country-panel">
        <header className="dashboard-panel-heading"><div><h2>Đối tác theo quốc gia</h2><p>Phân bố mạng lưới hợp tác</p></div><Link to="/partners" className="dashboard-text-link">Xem danh sách</Link></header>
        <div className="dashboard-country-list">{countryData.map((item) => <div className="dashboard-country-row" key={item.code}><span className="dashboard-country-code">{item.code}</span><div className="dashboard-country-info"><div><strong>{item.name}</strong><span>{item.count}</span></div><div className="dashboard-country-track"><i style={{ width: `${item.share}%`, background: item.color }} /></div></div></div>)}</div>
        <div className="dashboard-country-foot"><span>Đang hợp tác với</span><strong>18 quốc gia / vùng lãnh thổ</strong></div>
      </article>
    </div>

    <article className="dashboard-panel dashboard-expiring-panel">
      <header className="dashboard-panel-heading"><div><div className="dashboard-title-with-icon"><span className="dashboard-mini-icon"><Icon name="alert" /></span><h2>Thỏa thuận sắp đến hạn</h2><span className="dashboard-count-pill">3</span></div><p>Các MOU/MOA cần được theo dõi trong 90 ngày tới</p></div><Link className="dashboard-text-link" to="/agreements">Xem tất cả <span aria-hidden="true">→</span></Link></header>
      <div className="dashboard-expiring-table-wrap"><table className="dashboard-expiring-table"><thead><tr><th>ĐỐI TÁC</th><th>LOẠI</th><th>SỐ HIỆU</th><th>NGÀY HẾT HẠN</th><th>TÌNH TRẠNG</th></tr></thead><tbody>{expiringItems.map((item) => <tr key={item.id}><td><Link to="/agreements">{item.partner}</Link></td><td><span className="dashboard-type-pill">{item.type}</span></td><td className="dashboard-reference">{item.reference}</td><td>{formatDate(item.expires, { day: '2-digit', month: 'short', year: 'numeric' })}</td><td><span className={`dashboard-deadline ${item.days <= 30 ? 'urgent' : ''}`}><i />Còn {item.days} ngày</span></td></tr>)}</tbody></table></div>
    </article>
  </section>;
}
