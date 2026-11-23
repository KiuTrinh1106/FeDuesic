import { useEffect, useMemo, useState } from 'react';
import Pagination from '../components/common/Pagination';
import auditLogsApi from '../features/admin/auditLogsApi';
import mockUsers from '../mocks/users';

const PAGE_SIZE = 10;
const actions = { CREATE: 'Tạo mới', UPDATE: 'Cập nhật', STATUS_CHANGE: 'Đổi trạng thái', SOFT_DELETE: 'Xóa mềm', RESTORE: 'Khôi phục', ROLE_CHANGE: 'Đổi vai trò', PASSWORD_RESET: 'Đặt lại mật khẩu', MODULE_TOGGLE: 'Bật / tắt phân hệ', MODULE_CONFIG_UPDATE: 'Cập nhật cấu hình phân hệ', EXPORT_REPORT: 'Xuất báo cáo', LOGIN: 'Đăng nhập', LOGOUT: 'Đăng xuất', ARCHIVE: 'Lưu trữ', DELETE: 'Xóa', VIEW_SENSITIVE: 'Xem dữ liệu nhạy cảm', EXPORT_WORD: 'Xuất Word' };
const entities = { partners: 'Đối tác', agreements: 'Thỏa thuận', delegations: 'Đoàn khách', documents: 'Tài liệu', projects: 'Dự án', users: 'Người dùng', system_modules: 'Phân hệ hệ thống', audit_logs: 'Nhật ký thao tác', reports: 'Báo cáo' };
const errorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Không tải được nhật ký thao tác.';
const actorOf = (item) => item.userFullName || item.user_full_name || item.user?.fullName || item.user?.full_name || item.username || item.userName || item.user_name || mockUsers.find((user) => String(user.id) === String(item.user_id ?? item.userId))?.fullName || (item.userId || item.user_id ? `Người dùng #${item.userId || item.user_id}` : 'Hệ thống');
const timeOf = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};
const prettyValue = (value) => {
  if (value == null) return 'Không có dữ liệu được API cấp quyền trả về.';
  if (typeof value === 'string') {
    try { return JSON.stringify(JSON.parse(value), null, 2); } catch (_) { return value; }
  }
  return JSON.stringify(value, null, 2);
};

export default function AuditLogsPage() {
  const [filters, setFilters] = useState({ user: '', actionType: '', targetEntity: '', targetId: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const paramsKey = useMemo(() => JSON.stringify({ page, pageSize: PAGE_SIZE, ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)) }), [page, filters]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    // BE API: filters follow UC 05.3 and the audit_logs fields in BCTN V31.
    auditLogsApi.list(JSON.parse(paramsKey)).then((result) => {
      if (!active) return;
      const data = result?.data || result || {};
      const rows = Array.isArray(data) ? data : data.items || data.content || data.logs || [];
      const recordCount = Number(data.total ?? data.totalElements ?? data.total_elements ?? rows.length);
      setItems(rows);
      setTotal(recordCount);
      setPageCount(Number(data.totalPages || data.total_pages) || Math.max(1, Math.ceil(recordCount / PAGE_SIZE)));
    }).catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [paramsKey, reloadKey]);

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters({ user: '', actionType: '', targetEntity: '', targetId: '', from: '', to: '' });
    setPage(1);
  }

  return <section className="audit-page">
    <div className="partners-heading"><div><h1>Nhật ký thao tác</h1></div></div>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setReloadKey((value) => value + 1)}>Thử lại</button></div>}

    <div className="audit-filter-panel">
      <label className="audit-filter-field"><span>Người dùng</span><input name="user" value={filters.user} onChange={changeFilter} placeholder="Tên hoặc tài khoản" /></label>
      <label className="audit-filter-field"><span>Hành động</span><select name="actionType" value={filters.actionType} onChange={changeFilter}><option value="">Tất cả hành động</option>{Object.entries(actions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="audit-filter-field"><span>Đối tượng</span><select name="targetEntity" value={filters.targetEntity} onChange={changeFilter}><option value="">Tất cả đối tượng</option>{Object.entries(entities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="audit-filter-field"><span>Mã đối tượng</span><input type="number" min="1" name="targetId" value={filters.targetId} onChange={changeFilter} placeholder="ID bản ghi" /></label>
      <label className="audit-filter-field"><span>Từ ngày</span><input type="date" name="from" value={filters.from} onChange={changeFilter} /></label>
      <label className="audit-filter-field"><span>Đến ngày</span><input type="date" name="to" value={filters.to} onChange={changeFilter} /></label>
      <button type="button" className="audit-clear-button" onClick={clearFilters}>Xóa bộ lọc</button>
    </div>

    <div className="audit-table-card">
      {loading ? <div className="partner-loading" role="status">Đang tải nhật ký…</div> : items.length ? <div className="partner-table-scroll"><table className="partner-table audit-table"><thead><tr><th>NGƯỜI DÙNG</th><th>HÀNH ĐỘNG</th><th>ĐỐI TƯỢNG</th><th>ĐỊA CHỈ IP</th><th>THỜI GIAN</th><th>DỮ LIỆU TRƯỚC / SAU</th></tr></thead><tbody>{items.map((item, index) => {
        const action = item.actionType || item.action_type || item.action || '';
        const entity = item.targetEntity || item.target_entity || item.entity || '';
        const targetId = item.targetId ?? item.target_id;
        const createdAt = item.createdAt || item.created_at || item.timestamp;
        const before = item.oldValue ?? item.old_value ?? item.before;
        const after = item.newValue ?? item.new_value ?? item.after;
        const rowId = item.id || `${createdAt || 'log'}-${index}`;
        return <tr key={rowId}><td><strong>{actorOf(item)}</strong>{(item.userRole || item.user_role || item.user?.role) && <small>{item.userRole || item.user_role || item.user?.role}</small>}</td><td><span className={`audit-action audit-action-${String(action).toLowerCase()}`}>{actions[action] || action || '—'}</span></td><td>{entities[entity] || entity || '—'}{targetId != null && <small>Mã: {targetId}</small>}</td><td>{item.ip_address || item.ipAddress || '—'}</td><td>{timeOf(createdAt)}</td><td>{before != null || after != null ? <details className="audit-change-details"><summary>Xem thay đổi</summary><div className="audit-change-grid"><section><h3>Trước</h3><pre>{prettyValue(before)}</pre></section><section><h3>Sau</h3><pre>{prettyValue(after)}</pre></section></div></details> : <span className="audit-no-change">Không có dữ liệu chi tiết</span>}</td></tr>;
      })}</tbody></table></div> : <div className="audit-empty"><span className="audit-empty-icon" aria-hidden="true">◷</span><h2>Không có nhật ký phù hợp</h2></div>}
      {!loading && items.length > 0 && <div className="partner-table-footer"><span>{total} bản ghi · Trang {page} / {pageCount}</span><Pagination page={page} pageCount={pageCount} onChange={setPage} /></div>}
    </div>
  </section>;
}
