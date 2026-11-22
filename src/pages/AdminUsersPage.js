import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import usersApi from '../features/admin/usersApi';
import { USER_ROLE_LABELS, USER_ROLES } from '../utils/constants';

const PAGE_SIZE = 8;
const roleOptions = [USER_ROLES.ADMIN, USER_ROLES.STAFF, USER_ROLES.LEADER, USER_ROLES.UNIT];
const emptyForm = { username: '', fullName: '', email: '', roleCode: USER_ROLES.STAFF, isActive: true, password: '' };
const errorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Không thể thực hiện thao tác. Vui lòng thử lại.';
const activeValue = (value) => value === undefined || value === null ? true : value === true || value === 1 || value === '1' || value === 'true';
const normalized = (user) => ({ ...user, fullName: user.fullName || user.full_name || '', roleCode: user.roleCode || user.role_code || user.role?.code || user.role || '', isActive: activeValue(user.isActive ?? user.is_active) });

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    usersApi.list().then((result) => { if (active) setUsers((Array.isArray(result) ? result : result?.items || result?.content || []).map(normalized)); })
      .catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => users.filter((user) => {
    const term = query.trim().toLocaleLowerCase('vi');
    const matchesText = `${user.fullName} ${user.username} ${user.email || ''}`.toLocaleLowerCase('vi').includes(term);
    return matchesText && (!roleFilter || user.roleCode === roleFilter) && (statusFilter === '' || String(Boolean(user.isActive)) === statusFilter);
  }), [users, query, roleFilter, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function resetForm() { setForm(emptyForm); setEditing(null); setFormErrors({}); setFormOpen(false); }
  function openCreate() { setForm(emptyForm); setEditing(null); setFormErrors({}); setError(''); setFormOpen(true); }
  function openEdit(user) { setEditing(user); setForm({ ...emptyForm, ...user, password: '' }); setFormErrors({}); setError(''); setFormOpen(true); }
  function change(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setFormErrors((current) => ({ ...current, [name]: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.username.trim()) nextErrors.username = 'Vui lòng nhập tên đăng nhập.';
    if (!form.fullName.trim()) nextErrors.fullName = 'Vui lòng nhập họ và tên.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Email chưa đúng định dạng.';
    if (!editing && form.password.length < 8) nextErrors.password = 'Mật khẩu ban đầu cần ít nhất 8 ký tự.';
    if (Object.keys(nextErrors).length) { setFormErrors(nextErrors); return; }
    setSaving(true);
    setError('');
    const payload = { username: form.username.trim(), fullName: form.fullName.trim(), email: form.email.trim() || null, roleCode: form.roleCode, isActive: form.isActive };
    if (form.password) payload.password = form.password;
    try {
      const saved = editing ? await usersApi.update(editing.id, payload) : await usersApi.create(payload);
      const row = normalized(saved);
      setUsers((current) => editing ? current.map((user) => String(user.id) === String(row.id) ? row : user) : [row, ...current]);
      setNotice(editing ? 'Đã cập nhật tài khoản người dùng.' : 'Đã tạo tài khoản người dùng.');
      setPage(1);
      resetForm();
    } catch (err) {
      const message = errorMessage(err);
      if (errorMessage(err).toLocaleLowerCase('vi').includes('tên đăng nhập')) setFormErrors((current) => ({ ...current, username: message }));
      else if (errorMessage(err).toLocaleLowerCase('vi').includes('email')) setFormErrors((current) => ({ ...current, email: message }));
      else setError(message);
    } finally { setSaving(false); }
  }

  async function toggleStatus() {
    if (!statusTarget) return;
    const next = { ...statusTarget, isActive: !statusTarget.isActive };
    try {
      await usersApi.update(statusTarget.id, { username: statusTarget.username, fullName: statusTarget.fullName, email: statusTarget.email || null, roleCode: statusTarget.roleCode, isActive: next.isActive });
      setUsers((current) => current.map((user) => String(user.id) === String(next.id) ? next : user));
      setNotice(next.isActive ? 'Đã kích hoạt tài khoản.' : 'Đã ngừng hoạt động tài khoản.');
    } catch (err) { setError(`Không thể cập nhật trạng thái tài khoản: ${errorMessage(err)}`); }
    finally { setStatusTarget(null); }
  }

  return <section className="admin-users-page">
    <div className="partners-heading"><div><p className="partners-eyebrow">QUẢN TRỊ HỆ THỐNG</p><h1>Quản trị người dùng</h1><p className="partners-subtitle">Quản lý tài khoản, vai trò và trạng thái truy cập.</p></div><button className="partner-primary-button" type="button" onClick={openCreate}><span aria-hidden="true">＋</span> Thêm người dùng</button></div>
    <div className="admin-role-note"><strong>Mã vai trò Chuyên viên:</strong> <code>CHUYEN_VIEN</code></div>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {notice && <div className="partner-success" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="Đóng">×</button></div>}

    <div className="admin-users-filters">
      <label className="partner-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Tìm tên, tài khoản hoặc email..." aria-label="Tìm người dùng" /></label>
      <label className="partner-select"><span>Vai trò</span><select value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }}><option value="">Tất cả vai trò</option>{roleOptions.map((role) => <option key={role} value={role}>{USER_ROLE_LABELS[role]}</option>)}</select></label>
      <label className="partner-select"><span>Trạng thái</span><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">Tất cả</option><option value="true">Đang hoạt động</option><option value="false">Ngừng hoạt động</option></select></label>
      <span className="partner-result-count">{filtered.length} người dùng</span>
    </div>

    <div className="partner-table-card admin-users-table-card">
      {loading ? <div className="partner-loading" role="status">Đang tải người dùng…</div> : visible.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>NGƯỜI DÙNG</th><th>TÊN ĐĂNG NHẬP</th><th>EMAIL</th><th>VAI TRÒ</th><th>TRẠNG THÁI</th><th><span className="visually-hidden">Thao tác</span></th></tr></thead><tbody>{visible.map((user) => <tr key={user.id}><td><span className="admin-user-avatar" aria-hidden="true">{user.fullName?.trim()?.charAt(0)?.toLocaleUpperCase('vi') || 'U'}</span><strong className="admin-user-name">{user.fullName}</strong></td><td>{user.username}</td><td>{user.email || '—'}</td><td><span className="admin-role-chip">{USER_ROLE_LABELS[user.roleCode] || user.roleCode}</span><small>{user.roleCode}</small></td><td><StatusBadge status={user.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'} /></td><td><div className="partner-row-actions"><button type="button" onClick={() => openEdit(user)} aria-label={`Sửa ${user.username}`} title="Chỉnh sửa">✎</button><button type="button" onClick={() => setStatusTarget(user)} aria-label={`${user.isActive ? 'Ngừng' : 'Kích hoạt'} ${user.username}`} title={user.isActive ? 'Ngừng hoạt động' : 'Kích hoạt'}>{user.isActive ? '◉' : '⏻'}</button></div></td></tr>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">♙</span><h2>{users.length ? 'Không tìm thấy người dùng' : 'Chưa có tài khoản người dùng'}</h2><p>{users.length ? 'Thử thay đổi từ khóa hoặc bộ lọc.' : 'Thêm tài khoản đầu tiên vào hệ thống.'}</p>{!users.length && <button className="partner-primary-button" type="button" onClick={openCreate}>＋ Thêm người dùng</button>}</div>}
      {!loading && filtered.length > 0 && <div className="partner-table-footer"><span>Hiển thị {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} trong {filtered.length} người dùng</span><Pagination page={page} pageCount={pageCount} onChange={setPage} /></div>}
    </div>

    {formOpen && <div className="admin-user-modal-backdrop"><section className="admin-user-modal" role="dialog" aria-modal="true" aria-labelledby="user-form-title"><header><div><p className="partners-eyebrow">TÀI KHOẢN</p><h2 id="user-form-title">{editing ? 'Cập nhật người dùng' : 'Thêm người dùng'}</h2></div><button type="button" className="admin-modal-close" onClick={resetForm} aria-label="Đóng">×</button></header><form onSubmit={submit} noValidate><div className="admin-user-form-grid">
      <label className="partner-form-field"><span>Họ và tên *</span><input name="fullName" value={form.fullName} onChange={change} placeholder="Họ và tên người dùng" aria-invalid={Boolean(formErrors.fullName)} />{formErrors.fullName && <small role="alert">{formErrors.fullName}</small>}</label>
      <label className="partner-form-field"><span>Tên đăng nhập *</span><input name="username" value={form.username} onChange={change} disabled={Boolean(editing)} placeholder="Tên dùng để đăng nhập" aria-invalid={Boolean(formErrors.username)} />{formErrors.username && <small role="alert">{formErrors.username}</small>}</label>
      <label className="partner-form-field"><span>Email</span><input name="email" type="email" value={form.email || ''} onChange={change} placeholder="name@example.edu.vn" aria-invalid={Boolean(formErrors.email)} />{formErrors.email && <small role="alert">{formErrors.email}</small>}</label>
      <label className="partner-form-field"><span>Vai trò *</span><select name="roleCode" value={form.roleCode} onChange={change}>{roleOptions.map((role) => <option key={role} value={role}>{USER_ROLE_LABELS[role]} ({role})</option>)}</select></label>
      <label className="partner-form-field"><span>{editing ? 'Mật khẩu mới (để trống nếu giữ nguyên)' : 'Mật khẩu ban đầu *'}</span><input name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} placeholder={editing ? 'Không thay đổi mật khẩu' : 'Ít nhất 8 ký tự'} aria-invalid={Boolean(formErrors.password)} />{formErrors.password && <small role="alert">{formErrors.password}</small>}</label>
      <label className="admin-user-checkbox"><input name="isActive" type="checkbox" checked={Boolean(form.isActive)} onChange={change} /><span>Tài khoản đang hoạt động</span></label>
    </div><p className="admin-password-note">Khi nối backend, mật khẩu sẽ được gửi để backend băm và lưu an toàn. Chế độ mock không lưu mật khẩu.</p><footer><button type="button" className="partner-secondary-button" onClick={resetForm}>Hủy</button><button type="submit" className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Tạo tài khoản'}</button></footer></form></section></div>}

    <ConfirmDialog open={Boolean(statusTarget)} title={statusTarget?.isActive ? 'Ngừng hoạt động tài khoản?' : 'Kích hoạt tài khoản?'} onCancel={() => setStatusTarget(null)} onConfirm={toggleStatus}>{statusTarget?.isActive ? <>Tài khoản <strong>{statusTarget?.username}</strong> sẽ không thể đăng nhập cho đến khi được kích hoạt lại.</> : <>Cho phép tài khoản <strong>{statusTarget?.username}</strong> đăng nhập trở lại?</>}</ConfirmDialog>
  </section>;
}
