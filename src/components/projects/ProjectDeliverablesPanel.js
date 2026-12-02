import { useCallback, useEffect, useState } from 'react';
import { TrashIcon } from '../common/ActionIcons';
import documentsApi from '../../features/documents/documentsApi';
import projectDeliverablesApi from '../../features/projects/projectDeliverablesApi';

const emptyForm = { deliverableType: '', name: '', deadline: '', submissionDate: '', status: '', documentId: '' };
const errorMessage = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const rowsOf = (result) => Array.isArray(result) ? result : result?.items || result?.content || [];
const date = (value) => value ? new Intl.DateTimeFormat('vi-VN').format(new Date(`${value}T00:00:00`)) : '—';
const documentName = (document) => document.fileName || document.file_name || document.name || `Tài liệu #${document.id}`;

export default function ProjectDeliverablesPanel({ projectId }) {
  const [items, setItems] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [deliverableResult, documentResult] = await Promise.all([
      projectDeliverablesApi.list(projectId),
      documentsApi.list(),
    ]);
    setItems(rowsOf(deliverableResult));
    setDocuments(rowsOf(documentResult));
  }, [projectId]);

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
    setForm({
      deliverableType: item.deliverableType || item.deliverable_type || '',
      name: item.name || '',
      deadline: item.deadline || '',
      submissionDate: item.submissionDate || item.submission_date || '',
      status: item.status || '',
      documentId: item.documentId || item.document_id ? String(item.documentId || item.document_id) : '',
    });
    setEditing(item);
    setFormOpen(true);
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    if (!form.deliverableType.trim() || !form.name.trim() || !form.deadline) {
      setError('Nhập loại, tên mốc bàn giao và hạn hoàn thành.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      deliverableType: form.deliverableType.trim(),
      name: form.name.trim(),
      deadline: form.deadline,
      submissionDate: form.submissionDate || null,
      status: form.status.trim() || null,
      documentId: form.documentId ? Number(form.documentId) : null,
    };
    try {
      if (editing) await projectDeliverablesApi.update(projectId, editing.id, payload);
      else await projectDeliverablesApi.create(projectId, payload);
      await load();
      setFormOpen(false);
      setEditing(null);
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  }

  async function remove(item) {
    if (!window.confirm(`Xóa mốc “${item.name}”?`)) return;
    try {
      await projectDeliverablesApi.remove(projectId, item.id);
      await load();
      setError('');
    } catch (err) { setError(errorMessage(err)); }
  }

  const availableDocuments = documents.filter((document) => document.status !== 'ARCHIVED' || String(document.id) === String(form.documentId));

  return <article className="project-info-card project-deliverables-card">
    <div className="project-section-heading"><div><h2>Mốc bàn giao và báo cáo</h2><p>Theo dõi hạn nộp, ngày hoàn thành và tài liệu bàn giao.</p></div><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Thêm mốc bàn giao</button></div>
    {error && <div className="partner-alert" role="alert">{error}</div>}
    {formOpen && <form className="deliverable-form" onSubmit={save}>
      <div className="funding-form-grid">
        <label>Loại mốc *<input maxLength={50} value={form.deliverableType} onChange={(event) => setForm({ ...form, deliverableType: event.target.value })} placeholder="Ví dụ: Báo cáo" /></label>
        <label>Tên mốc / báo cáo *<input maxLength={255} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Hạn hoàn thành *<input type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} /></label>
        <label>Ngày nộp<input type="date" value={form.submissionDate} onChange={(event) => setForm({ ...form, submissionDate: event.target.value })} /></label>
        <label>Trạng thái<input maxLength={50} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} /></label>
        <label>Tài liệu bàn giao<select value={form.documentId} onChange={(event) => setForm({ ...form, documentId: event.target.value })}><option value="">Chưa liên kết tài liệu</option>{availableDocuments.map((document) => <option key={document.id} value={document.id}>{documentName(document)}</option>)}</select></label>
      </div>
      <div className="project-form-actions"><button className="partner-secondary-button" type="button" onClick={() => { setFormOpen(false); setEditing(null); }}>Hủy</button><button className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Lưu mốc bàn giao'}</button></div>
    </form>}
    {loading ? <div className="partner-loading" role="status">Đang tải các mốc bàn giao…</div> : <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>LOẠI / TÊN</th><th>HẠN HOÀN THÀNH</th><th>NGÀY NỘP</th><th>TRẠNG THÁI</th><th>TÀI LIỆU</th><th /></tr></thead><tbody>{items.length ? items.map((item) => <tr key={item.id}>
      <td><strong>{item.name}</strong><small>{item.deliverableType || item.deliverable_type}</small></td>
      <td>{date(item.deadline)}</td><td>{date(item.submissionDate || item.submission_date)}</td><td>{item.status || '—'}</td>
      <td>{item.documentId || item.document_id ? <a href="/documents">{documentName(documents.find((document) => String(document.id) === String(item.documentId || item.document_id)) || { id: item.documentId || item.document_id })}</a> : '—'}</td>
      <td><div className="partner-row-actions"><button type="button" onClick={() => openEdit(item)} aria-label="Sửa mốc bàn giao">✎</button><button type="button" onClick={() => remove(item)} aria-label="Xóa mốc bàn giao"><TrashIcon /></button></div></td>
    </tr>) : <tr><td colSpan="6" className="project-empty-cell">Chưa có mốc bàn giao hoặc báo cáo.</td></tr>}</tbody></table></div>}
  </article>;
}
