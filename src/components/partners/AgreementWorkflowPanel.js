import { useCallback, useEffect, useState } from 'react';
import { TrashIcon } from '../common/ActionIcons';
import agreementWorkflowsApi from '../../features/partners/agreementWorkflowsApi';
import formatDate from '../../utils/formatDate';

const emptyForm = { stageName: '', status: '', note: '' };
const errorMessage = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const rowsOf = (result) => Array.isArray(result) ? result : result?.items || result?.content || [];

export default function AgreementWorkflowPanel({ agreementId }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setItems(rowsOf(await agreementWorkflowsApi.list(agreementId)));
  }, [agreementId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    load().catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [load]);

  function openCreate() {
    setForm(emptyForm);
    setEditing(null);
    setFormOpen(true);
    setError('');
  }

  function openEdit(item) {
    setForm({ stageName: item.stageName || item.stage_name || '', status: item.status || '', note: item.note || '' });
    setEditing(item);
    setFormOpen(true);
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    if (!form.stageName.trim() || !form.status.trim()) {
      setError('Nhập tên bước xử lý và trạng thái.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = { stageName: form.stageName.trim(), status: form.status.trim(), note: form.note.trim() || null };
    try {
      if (editing) await agreementWorkflowsApi.update(agreementId, editing.id, payload);
      else await agreementWorkflowsApi.create(agreementId, payload);
      await load();
      setFormOpen(false);
      setEditing(null);
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  }

  async function remove(item) {
    if (!window.confirm(`Xóa bước “${item.stageName || item.stage_name}”?`)) return;
    try {
      await agreementWorkflowsApi.remove(agreementId, item.id);
      await load();
      setError('');
    } catch (err) { setError(errorMessage(err)); }
  }

  return <section className="agreement-workflows">
    <header className="agreement-workflows-heading"><div><h2>Quy trình xử lý</h2><p>Theo dõi các bước và trạng thái xử lý thỏa thuận.</p></div><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Thêm bước</button></header>
    {error && <div className="partner-alert" role="alert">{error}</div>}
    {formOpen && <form className="agreement-workflow-form" onSubmit={save}>
      <h3>{editing ? 'Cập nhật bước xử lý' : 'Bước xử lý mới'}</h3>
      <div className="partner-form-grid">
        <label className="partner-form-field"><span>Tên bước *</span><input maxLength={100} value={form.stageName} onChange={(event) => setForm({ ...form, stageName: event.target.value })} /></label>
        <label className="partner-form-field"><span>Trạng thái *</span><input maxLength={50} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} /></label>
        <label className="partner-form-field partner-form-span"><span>Ghi chú</span><textarea rows={3} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label>
      </div>
      <div className="partner-form-actions"><button type="button" className="partner-secondary-button" onClick={() => { setFormOpen(false); setEditing(null); }}>Hủy</button><button type="submit" className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Lưu bước xử lý'}</button></div>
    </form>}
    {loading ? <div className="partner-loading" role="status">Đang tải các bước xử lý…</div> : items.length ? <div className="partner-table-scroll"><table className="partner-table agreement-workflow-table"><thead><tr><th>BƯỚC XỬ LÝ</th><th>TRẠNG THÁI</th><th>GHI CHÚ</th><th>CẬP NHẬT</th><th /></tr></thead><tbody>{items.map((item) => <tr key={item.id}>
      <td>{item.stageName || item.stage_name}</td><td>{item.status}</td><td>{item.note || '—'}</td><td>{formatDate(item.updatedAt || item.updated_at)}</td>
      <td><div className="partner-row-actions"><button type="button" onClick={() => openEdit(item)} aria-label="Sửa bước xử lý">✎</button><button type="button" onClick={() => remove(item)} aria-label="Xóa bước xử lý"><TrashIcon /></button></div></td>
    </tr>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">↻</span><h2>Chưa có bước xử lý</h2><p>Thêm các bước để theo dõi tiến độ xét duyệt và ký kết.</p></div>}
  </section>;
}
