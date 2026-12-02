import { useCallback, useEffect, useState } from 'react';
import { TrashIcon } from '../common/ActionIcons';
import ConfirmDialog from '../common/ConfirmDialog';
import documentsApi from '../../features/documents/documentsApi';
import partnerInteractionsApi from '../../features/partners/partnerInteractionsApi';
import formatDate from '../../utils/formatDate';

const emptyForm = { meetingDate: '', location: '', chairperson: '', attendees: '', summaryContent: '', documentId: '' };
const errorMessage = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const rowsOf = (result) => Array.isArray(result) ? result : result?.items || result?.content || [];
const documentName = (document) => document.fileName || document.file_name || document.name || `Tài liệu #${document.id}`;

export default function PartnerInteractionsPanel({ partnerId }) {
  const [items, setItems] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [interactionResult, documentResult] = await Promise.all([
      partnerInteractionsApi.list(partnerId),
      documentsApi.list(),
    ]);
    setItems(rowsOf(interactionResult));
    setDocuments(rowsOf(documentResult));
  }, [partnerId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    load().catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
    setError('');
  }

  function openEdit(item) {
    setEditing(item);
    setFormOpen(true);
    setForm({
      meetingDate: item.meetingDate || item.meeting_date || '',
      location: item.location || '',
      chairperson: item.chairperson || '',
      attendees: item.attendees || '',
      summaryContent: item.summaryContent || item.summary_content || '',
      documentId: item.documentId || item.document_id ? String(item.documentId || item.document_id) : '',
    });
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    if (!form.meetingDate || !form.summaryContent.trim()) {
      setError('Nhập ngày làm việc và nội dung tóm tắt.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      meetingDate: form.meetingDate,
      location: form.location.trim() || null,
      chairperson: form.chairperson.trim() || null,
      attendees: form.attendees.trim() || null,
      summaryContent: form.summaryContent.trim(),
      documentId: form.documentId ? Number(form.documentId) : null,
    };
    try {
      if (editing) await partnerInteractionsApi.update(partnerId, editing.id, payload);
      else await partnerInteractionsApi.create(partnerId, payload);
      await load();
      setForm(emptyForm);
      setFormOpen(false);
      setEditing(null);
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  }

  async function remove() {
    if (!deleteTarget) return;
    try {
      await partnerInteractionsApi.remove(partnerId, deleteTarget.id);
      await load();
      setDeleteTarget(null);
    } catch (err) { setError(errorMessage(err)); setDeleteTarget(null); }
  }

  const availableDocuments = documents.filter((document) => document.status !== 'ARCHIVED' || String(document.id) === String(form.documentId));

  return <section className="partner-interactions">
    <header className="partner-interactions-heading"><div><h2>Cuộc họp và làm việc</h2><p>Ghi nhận từng buổi làm việc với đối tác và tài liệu liên quan.</p></div><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Ghi nhận buổi làm việc</button></header>
    {error && <div className="partner-alert" role="alert">{error}</div>}
    {formOpen && <form className="partner-interaction-form" onSubmit={save}>
      <h3>{editing ? 'Cập nhật buổi làm việc' : 'Thông tin buổi làm việc'}</h3>
      <div className="partner-form-grid">
        <label className="partner-form-field"><span>Ngày làm việc *</span><input type="date" value={form.meetingDate} onChange={(event) => setForm({ ...form, meetingDate: event.target.value })} /></label>
        <label className="partner-form-field"><span>Địa điểm</span><input maxLength={255} value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></label>
        <label className="partner-form-field"><span>Chủ trì</span><input maxLength={100} value={form.chairperson} onChange={(event) => setForm({ ...form, chairperson: event.target.value })} /></label>
        <label className="partner-form-field"><span>Thành phần tham dự</span><textarea rows={2} value={form.attendees} onChange={(event) => setForm({ ...form, attendees: event.target.value })} /></label>
        <label className="partner-form-field"><span>Nội dung tóm tắt *</span><textarea rows={3} value={form.summaryContent} onChange={(event) => setForm({ ...form, summaryContent: event.target.value })} /></label>
        <label className="partner-form-field"><span>Tài liệu liên quan</span><select value={form.documentId} onChange={(event) => setForm({ ...form, documentId: event.target.value })}><option value="">Chưa liên kết tài liệu</option>{availableDocuments.map((document) => <option key={document.id} value={document.id}>{documentName(document)}</option>)}</select></label>
      </div>
      <div className="partner-form-actions"><button type="button" className="partner-secondary-button" onClick={() => { setFormOpen(false); setEditing(null); }}>Hủy</button><button type="submit" className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Lưu buổi làm việc'}</button></div>
    </form>}
    {loading ? <div className="partner-loading" role="status">Đang tải lịch sử làm việc…</div> : items.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>NGÀY</th><th>ĐỊA ĐIỂM / CHỦ TRÌ</th><th>NỘI DUNG</th><th>TÀI LIỆU</th><th /></tr></thead><tbody>{items.map((item) => <tr key={item.id}>
      <td>{formatDate(item.meetingDate || item.meeting_date)}</td>
      <td>{item.location || '—'}<small>{item.chairperson || 'Chưa có chủ trì'}</small></td>
      <td>{item.summaryContent || item.summary_content}<small>{item.attendees ? `Thành phần: ${item.attendees}` : ''}</small></td>
      <td>{item.documentId || item.document_id ? <a href="/documents">{documentName(documents.find((document) => String(document.id) === String(item.documentId || item.document_id)) || { id: item.documentId || item.document_id })}</a> : '—'}</td>
      <td><div className="partner-row-actions"><button type="button" onClick={() => openEdit(item)} aria-label="Sửa buổi làm việc">✎</button><button type="button" onClick={() => setDeleteTarget(item)} aria-label="Xóa buổi làm việc"><TrashIcon /></button></div></td>
    </tr>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">◷</span><h2>Chưa có buổi làm việc</h2><p>Ghi lại cuộc họp, thành phần tham dự và kết luận với đối tác.</p></div>}
    <ConfirmDialog open={Boolean(deleteTarget)} title="Xóa buổi làm việc?" onCancel={() => setDeleteTarget(null)} onConfirm={remove}>Buổi làm việc ngày {formatDate(deleteTarget?.meetingDate || deleteTarget?.meeting_date)} sẽ được ẩn khỏi danh sách.</ConfirmDialog>
  </section>;
}
