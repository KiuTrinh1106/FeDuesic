import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import formatDate from '../utils/formatDate';
import DashboardWorldMap from '../components/DashboardWorldMap';

const periods = {
  month: { label: '30 ngày qua', partners: 4, agreements: 2 },
  quarter: { label: '90 ngày qua', partners: 11, agreements: 6 },
  year: { label: 'Năm 2026', partners: 26, agreements: 14 },
};

const countryData = [
  { name: 'Nhật Bản', count: 12, color: '#3675aa' },
  { name: 'Hàn Quốc', count: 9, color: '#53a7a0' },
  { name: 'Khác', count: 8, color: '#aab8c5' },
  { name: 'Hoa Kỳ', count: 7, color: '#e5a84b' },
  { name: 'Đức', count: 5, color: '#8877bd' },
];

const agreementYearData = [
  { name: '2021', count: 3 },
  { name: '2022', count: 4 },
  { name: '2023', count: 6 },
  { name: '2024', count: 8 },
  { name: '2025', count: 5 },
  { name: '2026', count: 2 },
];

const partnerTrend = [
  { year: '2019', count: 12 },
  { year: '2020', count: 15 },
  { year: '2021', count: 20 },
  { year: '2022', count: 25 },
  { year: '2023', count: 29 },
  { year: '2024', count: 34 },
  { year: '2025', count: 38 },
  { year: '2026', count: 41 },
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
    location: <><circle cx="12" cy="10" r="7" /><path d="M9 10a3 3 0 1 0 6 0c0-1.7-3-5-3-5s-3 3.3-3 5ZM8 16l-1 5h10l-1-5" /></>,
    alert: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function TrendChart({ values }) {
  const max = Math.max(...values.map((item) => item.count));
  const points = values.map((item, index) => `${18 + index * 47},${102 - (item.count / max) * 74}`).join(' ');
  const area = `18,105 ${points} 347,105`;
  return <div className="dashboard-chart-wrap">
    <svg className="dashboard-trend-chart" viewBox="0 0 366 126" role="img" aria-label="Biểu đồ tổng số đối tác tích lũy theo năm">
      {[28, 53, 78, 103].map((y) => <line key={y} x1="18" x2="350" y1={y} y2={y} className="dashboard-chart-grid" />)}
      <polygon points={area} className="dashboard-chart-area" />
      <polyline points={points} className="dashboard-chart-line" />
      {values.map((item, index) => <circle key={item.year} cx={18 + index * 47} cy={102 - (item.count / max) * 74} r="2.8" className="dashboard-chart-point" />)}
    </svg>
    <div className="dashboard-chart-months">{values.map((item) => <span key={item.year}>{item.year}</span>)}</div>
  </div>;
}

function BarChart({ data, label }) {
  const max = Math.max(...data.map((item) => item.count));
  return <div className="dashboard-bar-list" role="img" aria-label={label}>
    {data.map((item) => <div className="dashboard-bar-row" key={item.name}>
      <span className="dashboard-bar-label" title={item.name}>{item.name}</span>
      <div className="dashboard-bar-track"><i style={{ width: `${(item.count / max) * 100}%` }} /></div>
      <strong>{item.count}</strong>
    </div>)}
  </div>;
}

function CountryPieChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  let startAngle = -90;
  const slices = data.map((item) => {
    const endAngle = startAngle + (item.count / total) * 360;
    const startRadians = (startAngle * Math.PI) / 180;
    const endRadians = (endAngle * Math.PI) / 180;
    const startX = 90 + 78 * Math.cos(startRadians);
    const startY = 90 + 78 * Math.sin(startRadians);
    const endX = 90 + 78 * Math.cos(endRadians);
    const endY = 90 + 78 * Math.sin(endRadians);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    const path = `M 90 90 L ${startX} ${startY} A 78 78 0 ${largeArc} 1 ${endX} ${endY} Z`;
    startAngle = endAngle;
    return { ...item, path };
  });

  return <div className="dashboard-pie-layout">
    <svg className="dashboard-pie-chart" viewBox="0 0 180 180" role="img" aria-label="Biểu đồ tròn cơ cấu đối tác theo quốc gia">
      {slices.map((slice) => <path key={slice.name} d={slice.path} fill={slice.color} stroke="#fff" strokeWidth="2" />)}
    </svg>
    <ul className="dashboard-pie-legend">
      {data.map((item) => <li key={item.name}>
        <i style={{ background: item.color }} />
        <span>{item.name}</span>
        <strong>{item.count}</strong>
      </li>)}
      <li className="dashboard-pie-total"><span>Tổng đối tác</span><strong>{total}</strong></li>
    </ul>
  </div>;
}

export default function DashboardPage() {
  const [period, setPeriod] = useState('year');
  const data = periods[period];
  const today = useMemo(() => new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date()), []);

  return <section className="dashboard-page">
    <header className="dashboard-heading">
      <div><h1>Dashboard</h1></div>
      <div className="dashboard-heading-meta"><span className="dashboard-today"><Icon name="calendar" />{today}</span><span className="dashboard-demo-label"><span />Dữ liệu trình diễn</span></div>
    </header>

    <div className="dashboard-toolbar">
      <div><strong>Tổng quan hoạt động</strong></div>
      <label className="dashboard-period"><span className="visually-hidden">Chọn khoảng thời gian</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option value="month">30 ngày qua</option><option value="quarter">90 ngày qua</option><option value="year">Năm 2026</option></select></label>
    </div>

    <div className="dashboard-stat-grid">
      <Link className="dashboard-stat-card" to="/partners"><span className="dashboard-stat-icon blue"><Icon name="partners" /></span><span className="dashboard-stat-copy"><small>Tổng đối tác</small><strong>41</strong><em><b>+{data.partners}</b> đối tác mới · {data.label}</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
      <Link className="dashboard-stat-card" to="/partners"><span className="dashboard-stat-icon violet"><Icon name="location" /></span><span className="dashboard-stat-copy"><small>Số quốc gia</small><strong>18</strong><em>Đối tác tại nhiều quốc gia / vùng lãnh thổ</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
      <Link className="dashboard-stat-card" to="/agreements"><span className="dashboard-stat-icon green"><Icon name="agreement" /></span><span className="dashboard-stat-copy"><small>MOU / MOA còn hiệu lực</small><strong>28</strong><em><b>+{data.agreements}</b> thỏa thuận mới · {data.label}</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
      <Link className="dashboard-stat-card" to="/agreements"><span className="dashboard-stat-icon amber"><Icon name="alert" /></span><span className="dashboard-stat-copy"><small>Sắp hết hạn trong 90 ngày</small><strong>3</strong><em className="dashboard-warning-text">Cần theo dõi và xử lý</em></span><span className="dashboard-stat-link"><Icon name="arrow" /></span></Link>
    </div>

    <div className="dashboard-chart-grid">
      <article className="dashboard-panel dashboard-trend-panel">
        <header className="dashboard-panel-heading"><div><h2>Xu hướng đối tác</h2><p>Tổng số đối tác tích lũy qua các năm</p></div><span className="dashboard-panel-badge">2019 – 2026</span></header>
        <TrendChart values={partnerTrend} />
        <div className="dashboard-chart-legend"><span><i />Tổng đối tác</span><strong>41<small> năm 2026</small></strong></div>
      </article>
    </div>

    <div className="dashboard-bars-grid">
      <article className="dashboard-panel dashboard-bar-panel">
        <header className="dashboard-panel-heading"><div><h2>Đối tác theo quốc gia</h2><p>Phân bố mạng lưới hợp tác</p></div><Link to="/partners" className="dashboard-text-link">Xem</Link></header>
        <BarChart data={countryData} label="Biểu đồ cột số đối tác theo quốc gia" />
      </article>
      <article className="dashboard-panel dashboard-bar-panel">
        <header className="dashboard-panel-heading"><div><h2>Thỏa thuận theo năm</h2><p>Số MOU / MOA được ký kết</p></div><Link to="/agreements" className="dashboard-text-link">Xem</Link></header>
        <BarChart data={agreementYearData} label="Biểu đồ cột số thỏa thuận theo năm" />
      </article>
      <article className="dashboard-panel dashboard-bar-panel">
        <header className="dashboard-panel-heading"><div><h2>Cơ cấu đối tác theo quốc gia</h2><p>Tỷ trọng đối tác theo từng nước</p></div><Link to="/partners" className="dashboard-text-link">Xem</Link></header>
        <CountryPieChart data={countryData} />
      </article>
    </div>

    <DashboardWorldMap />

    <article className="dashboard-panel dashboard-expiring-panel">
      <header className="dashboard-panel-heading"><div><div className="dashboard-title-with-icon"><span className="dashboard-mini-icon"><Icon name="alert" /></span><h2>Thỏa thuận sắp đến hạn</h2></div><p>Các MOU/MOA cần được theo dõi trong 90 ngày tới</p></div><Link className="dashboard-text-link" to="/agreements">Xem tất cả <span aria-hidden="true">→</span></Link></header>
      <div className="dashboard-expiring-table-wrap"><table className="dashboard-expiring-table"><thead><tr><th>ĐỐI TÁC</th><th>LOẠI</th><th>SỐ HIỆU</th><th>NGÀY HẾT HẠN</th><th>TÌNH TRẠNG</th></tr></thead><tbody>{expiringItems.map((item) => <tr key={item.id}><td><Link to="/agreements">{item.partner}</Link></td><td><span className="dashboard-type-pill">{item.type}</span></td><td className="dashboard-reference">{item.reference}</td><td>{formatDate(item.expires, { day: '2-digit', month: 'short', year: 'numeric' })}</td><td><span className={`dashboard-deadline ${item.days <= 30 ? 'urgent' : ''}`}><i />Còn {item.days} ngày</span></td></tr>)}</tbody></table></div>
    </article>
  </section>;
}


