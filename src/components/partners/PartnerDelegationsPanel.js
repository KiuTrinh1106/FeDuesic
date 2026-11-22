import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';
import delegationsApi from '../../features/partners/delegationsApi';
import formatDate from '../../utils/formatDate';

const emptyMember = () => ({ fullName: '', nationalityCode: '', position: '', organization: '', isRepresentative: false });
const emptyForm = () => ({ delegationName: '', delegationType: 'INCOMING', startDate: '', endDate: '', externalReference: '', purpose: '', members: [emptyMember()] });
const getError = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';

export default function PartnerDelegationsPanel({ partnerId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    const result = await delegationsApi.listForPartner(partnerId);
    setItems(Array.isArray(result) ? result : result?.items || result?.content || []);
  }, [partnerId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    delegationsApi.listForPartner(partnerId)
      .then((result) => { if (active) setItems(Array.isArray(result) ? result : result?.items || result?.content || []); })
      .catch((err) => { if (active) setError(getError(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [partnerId]);

  function openCreate() { setError(''); setEditing(null); setForm(emptyForm()); setFormOpen(true); }
  function openEdit(item) {
    setError('');
    setEditing(item);
    setFormOpen(true);
    setForm({ delegationName: item.delegationName || item.delegation_name || '', delegationType: item.delegationType || item.delegation_type || 'INCOMING', startDate: item.startDate || item.start_date || '', endDate: item.endDate || item.end_date || '', externalReference: item.externalReference || item.external_reference || '', purpose: item.purpose || '', members: (item.members || []).map((member) => ({ ...member, fullName: member.fullName || member.full_name || '', nationalityCode: member.nationalityCode || member.nationality_code || '', position: member.position || '', organization: member.organization || '', isRepresentative: Boolean(member.isRepresentative ?? member.is_representative) })).concat([]) });
    setForm((current) => ({ ...current, members: current.members.length ? current.members : [emptyMember()] }));
  }
  function changeMember(index, field, value) {
    setForm((current) => ({ ...current, members: current.members.map((member, memberIndex) => memberIndex === index ? { ...member, [field]: value } : member) }));
  }

  async function save(event) {
    event.preventDefault();
    const members = form.members.filter((member) => member.fullName.trim());
    if (!form.delegationName.trim() || !form.startDate || (form.endDate && form.endDate < form.startDate) || !members.length) {
      setError('Nhập tên đoàn, ngày đến hợp lệ và ít nhất một thành viên có họ tên.');
      return;
    }
    setSaving(true); setError('');
    const payload = { ...form, delegationName: form.delegationName.trim(), members: members.map((member, index) => ({ ...member, ordinalNumber: index + 1 })), guestCount: members.length };
    try {
      if (editing) await delegationsApi.update(editing.id, payload);
      else await delegationsApi.createForPartner(partnerId, payload);
      await load();
      setEditing(null); setFormOpen(false);
    } catch (err) { setError(getError(err)); }
    finally { setSaving(false); }
  }

  async function remove() {
    if (!deleteTarget) return;
    try { await delegationsApi.remove(deleteTarget.id); await load(); setDeleteTarget(null); }
    catch (err) { setError(getError(err)); setDeleteTarget(null); }
  }

  return <section className="partner-delegations">
    <header className="partner-delegations-heading"><div><h2>Đoàn khách đến</h2><p>Đoàn và thành viên được ghi nhận theo hồ sơ đối tác này.</p></div><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Thêm đoàn</button></header>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {formOpen && <form className="delegation-form" onSubmit={save}>
      <div className="delegation-form-heading"><h3>{editing ? 'Chỉnh sửa đoàn khách' : 'Thông tin đoàn khách'}</h3><button type="button" onClick={() => setFormOpen(false)} aria-label="Đóng">×</button></div>
      <div className="delegation-form-grid">
        <label>Tên đoàn *<input value={form.delegationName} onChange={(e) => setForm({ ...form, delegationName: e.target.value })} maxLength={255} /></label>
        <label>Số hiệu / tham chiếu<input value={form.externalReference} onChange={(e) => setForm({ ...form, externalReference: e.target.value })} maxLength={100} /></label>
        <label>Ngày đến *<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
        <label>Ngày rời đi<input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
        <label className="delegation-purpose">Mục đích / nội dung<textarea rows="3" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></label>
      </div>
      <div className="delegation-members-heading"><h4>Thành viên đoàn</h4><button type="button" className="partner-secondary-button" onClick={() => setForm((current) => ({ ...current, members: [...current.members, emptyMember()] }))}>＋ Thêm thành viên</button></div>
      <div className="delegation-member-list">{form.members.map((member, index) => <div className="delegation-member-row" key={index}>
        <label>Họ và tên *<input value={member.fullName} onChange={(e) => changeMember(index, 'fullName', e.target.value)} /></label>
        <label>Quốc tịch<input value={member.nationalityCode} onChange={(e) => changeMember(index, 'nationalityCode', e.target.value)} placeholder="Mã quốc gia" /></label>
        <label>Chức vụ<input value={member.position} onChange={(e) => changeMember(index, 'position', e.target.value)} /></label>
        <label>Đơn vị<input value={member.organization} onChange={(e) => changeMember(index, 'organization', e.target.value)} /></label>
        <label className="delegation-representative"><input type="checkbox" checked={member.isRepresentative} onChange={(e) => changeMember(index, 'isRepresentative', e.target.checked)} /> Trưởng đoàn</label>
        <button type="button" className="delegation-remove-member" aria-label={`Bỏ thành viên ${index + 1}`} disabled={form.members.length === 1} onClick={() => setForm((current) => ({ ...current, members: current.members.filter((_, memberIndex) => memberIndex !== index) }))}>×</button>
      </div>)}</div>
      <div className="delegation-form-actions"><button type="button" className="partner-secondary-button" onClick={() => setFormOpen(false)}>Hủy</button><button type="submit" className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đoàn'}</button></div>
    </form>}
    <div className="partner-table-card delegation-table-card">{loading ? <div className="partner-loading">Đang tải danh sách đoàn…</div> : items.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>TÊN ĐOÀN</th><th>NGÀY ĐẾN</th><th>NGÀY RỜI ĐI</th><th>THÀNH VIÊN</th><th>THAM CHIẾU</th><th /></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><strong>{item.delegationName || item.delegation_name}</strong><small>{item.purpose || 'Đoàn khách đến'}</small></td><td>{formatDate(item.startDate || item.start_date)}</td><td>{formatDate(item.endDate || item.end_date)}</td><td>{item.members?.length ?? item.guestCount ?? item.guest_count ?? 0}</td><td>{item.externalReference || item.external_reference || '—'}</td><td><div className="partner-row-actions"><button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa đoàn" onClick={() => openEdit(item)}>✎</button><button type="button" title="Xóa" aria-label="Xóa đoàn" onClick={() => setDeleteTarget(item)}>⌫</button></div></td></tr>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">♧</span><h2>Chưa có đoàn khách</h2><p>Thêm đoàn đến để lưu thông tin chuyến thăm và thành phần đoàn cho đối tác.</p><button type="button" className="partner-secondary-button" onClick={openCreate}>＋ Thêm đoàn</button></div>}</div>
    <ConfirmDialog open={Boolean(deleteTarget)} title="Xóa thông tin đoàn?" onCancel={() => setDeleteTarget(null)} onConfirm={remove}>Thông tin đoàn “{deleteTarget?.delegationName || deleteTarget?.delegation_name}” và danh sách thành viên sẽ bị xóa khỏi bản trình diễn.</ConfirmDialog>
  </section>;
}
