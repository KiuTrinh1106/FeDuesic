import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArchiveIcon } from '../components/common/ActionIcons';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/common/StatusBadge';
import usersApi from '../features/admin/usersApi';
import projectsApi from '../features/projects/projectsApi';
import { getProjectLeaderName } from '../features/projects/projectUsers';

const STATES = { PROPOSED: 'Đề xuất', APPROVED: 'Đã phê duyệt', IN_PROGRESS: 'Đang triển khai', COMPLETED: 'Hoàn thành', FAILED: 'Không thành công' };
const money = (value, currency = 'VND') => new Intl.NumberFormat('vi-VN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value) || 0);
const errText = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const leaderName = (project, users) => { const name = getProjectLeaderName(project, users); return name === '—' ? 'Chưa phân công' : name; };

export default function ProjectsPage() {
  const [items, setItems] = useState([]); const [users, setUsers] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [query, setQuery] = useState(''); const [status, setStatus] = useState(''); const [removeTarget, setRemoveTarget] = useState(null); const [notice, setNotice] = useState('');
  const location = useLocation();
  useEffect(() => { if (location.state?.projectSaved) setNotice('Đã lưu hồ sơ dự án.'); }, [location.state]);
  useEffect(() => { let active = true; Promise.all([projectsApi.list(), usersApi.list()]).then(([data, userResult]) => { if (active) { setItems(Array.isArray(data) ? data : data?.items || []); setUsers(Array.isArray(userResult) ? userResult : userResult?.items || userResult?.content || []); } }).catch((e) => { if (active) setError(errText(e)); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const filtered = useMemo(() => items.filter((p) => `${p.projectCode} ${p.projectName} ${p.sponsor} ${p.managingUnit}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi')) && (!status || p.status === status)), [items, query, status]);
  const budgetTotals = Object.entries(items.reduce((totals, p) => { const currency = p.currency || 'VND'; totals[currency] = (totals[currency] || 0) + (Number(p.totalBudget) || 0); return totals; }, {})).map(([currency, value]) => money(value, currency)).join(' · ') || money(0);
  async function remove() { try { await projectsApi.remove(removeTarget.id); setItems((current) => current.filter((p) => p.id !== removeTarget.id)); setNotice('Đã lưu trữ dự án.'); } catch (e) { setError(errText(e)); } finally { setRemoveTarget(null); } }
  return <section className="projects-page">
    <div className="partners-heading"><div><h1>Dự án quốc tế &amp; nguồn vốn</h1></div><Link className="partner-primary-button" to="/projects/new">＋ Thêm dự án</Link></div>
    <div className="project-summary-grid"><div><span>Tổng dự án</span><strong>{items.length}</strong></div><div><span>Đang triển khai</span><strong>{items.filter((p) => p.status === 'IN_PROGRESS').length}</strong></div><div><span>Đã hoàn thành</span><strong>{items.filter((p) => p.status === 'COMPLETED').length}</strong></div><div><span>Tổng ngân sách theo tiền tệ</span><strong>{budgetTotals}</strong></div></div>
    {error && <div className="partner-alert" role="alert">{error}<button onClick={() => setError('')} aria-label="Đóng">×</button></div>}{notice && <div className="partner-success" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}
    <div className="partner-filter-panel"><label className="partner-search"><span>⌕</span><input aria-label="Tìm dự án" placeholder="Tìm mã, tên dự án, nhà tài trợ..." value={query} onChange={(e) => setQuery(e.target.value)} /></label><label className="partner-select"><span>Trạng thái</span><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tất cả trạng thái</option>{Object.entries(STATES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><span className="partner-result-count">{filtered.length} dự án</span></div>
    <div className="partner-table-card">{loading ? <div className="partner-loading">Đang tải danh sách dự án…</div> : filtered.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>MÃ / TÊN DỰ ÁN</th><th>NHÀ TÀI TRỢ</th><th>ĐƠN VỊ / TRƯỞNG DỰ ÁN</th><th>THỜI GIAN</th><th>NGÂN SÁCH</th><th>TRẠNG THÁI</th><th /></tr></thead><tbody>{filtered.map((p) => <tr key={p.id}><td><Link className="partner-name-link" to={`/projects/${p.id}`}>{p.projectName}</Link><small>{p.projectCode}</small></td><td>{p.sponsor || '—'}</td><td>{p.managingUnit || '—'}<small>{leaderName(p, users)}</small></td><td>{p.startDate || '—'}<small>đến {p.endDate || '—'}</small></td><td>{p.totalBudget == null ? '—' : money(p.totalBudget, p.currency)}</td><td><StatusBadge status={STATES[p.status] || p.status} /></td><td><div className="partner-row-actions"><Link to={`/projects/${p.id}/edit`} aria-label="Sửa dự án">✎</Link><button type="button" onClick={() => setRemoveTarget(p)} aria-label="Lưu trữ dự án"><ArchiveIcon /></button></div></td></tr>)}</tbody></table></div> : <div className="partner-empty"><span>◇</span><h2>Chưa có dự án phù hợp</h2><p>Điều chỉnh từ khóa hoặc thêm hồ sơ dự án mới.</p></div>}</div>
    <ConfirmDialog open={Boolean(removeTarget)} title="Lưu trữ dự án" onCancel={() => setRemoveTarget(null)} onConfirm={remove}>Dự án “{removeTarget?.projectName}” sẽ được ẩn khỏi danh sách. Dữ liệu liên quan được giữ lại.</ConfirmDialog>
  </section>;
}
