import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';
import delegationsApi from '../../features/partners/delegationsApi';
import partnersApi from '../../features/partners/partnersApi';
import formatDate from '../../utils/formatDate';

const STATUSES = [
  ['PLANNED', 'Dự kiến'],
  ['ONGOING', 'Đang diễn ra'],
  ['COMPLETED', 'Hoàn thành'],
  ['CANCELLED', 'Đã hủy'],
];
const emptyMember = () => ({ fullName: '', nationality: '', position: '', organization: '', isRepresentative: false });
const emptyForm = (inChargeUserId, partnerId) => ({
  delegationCode: '',
  delegationName: '',
  partnerId: partnerId || '',
  purpose: '',
  startDate: '',
  endDate: '',
  location: '',
  status: 'PLANNED',
  inChargeUserId: inChargeUserId || '',
  notes: '',
  attachmentsText: '',
  members: [emptyMember(), emptyMember()],
});
const getError = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const statusLabel = (status) => STATUSES.find(([value]) => value === status)?.[1] || status || 'Chưa cập nhật';
const searchable = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('vi');
const maskPassport = (value) => value ? `••••${String(value).slice(-4)}` : '';

export default function PartnerDelegationsPanel({ partnerId, partnerName = '', partnerCountry = '', inChargeUserId = '' }) {
  const [items, setItems] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(() => emptyForm(inChargeUserId, partnerId));
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const load = useCallback(async () => {
    const result = partnerId ? await delegationsApi.listForPartner(partnerId) : await delegationsApi.list();
    setItems(Array.isArray(result) ? result : result?.items || result?.content || []);
  }, [partnerId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (partnerId ? delegationsApi.listForPartner(partnerId) : Promise.all([delegationsApi.list(), partnersApi.list()]))
      .then((result) => {
        if (!active) return;
        if (partnerId) setItems(Array.isArray(result) ? result : result?.items || result?.content || []);
        else {
          const [delegationResult, partnerResult] = result;
          setItems(Array.isArray(delegationResult) ? delegationResult : delegationResult?.items || delegationResult?.content || []);
          setPartners(Array.isArray(partnerResult) ? partnerResult : partnerResult?.items || partnerResult?.content || []);
        }
      })
      .catch((err) => { if (active) setError(getError(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [partnerId]);

  const partnersById = useMemo(() => new Map(partners.map((item) => [String(item.id), item])), [partners]);
  const partnerFor = useCallback((item) => {
    const related = partnersById.get(String(item.partnerId || item.partner_id));
    return {
      name: related?.partnerName || related?.partner_name || related?.name || partnerName || 'Đối tác',
      country: related?.country || related?.countryName || related?.country_name || related?.countryCode || related?.country_code || partnerCountry,
      inChargeUserId: related?.inChargeUserId || related?.in_charge_user_id || inChargeUserId,
    };
  }, [partnersById, partnerName, partnerCountry, inChargeUserId]);
  const years = useMemo(() => [...new Set(items.map((item) => String(item.startDate || item.start_date || '').slice(0, 4)).filter(Boolean))].sort().reverse(), [items]);
  const filteredItems = useMemo(() => {
    const term = searchable(query.trim());
    return items.filter((item) => {
      const members = item.members || [];
      const matchesQuery = !term || [
        item.delegationName, item.delegationCode, item.delegation_name, item.delegation_code,
        partnerId ? partnerName : partnerFor(item).name,
        partnerId ? partnerCountry : partnerFor(item).country,
        ...members.map((member) => member.nationality || member.nationalityName || member.nationality_name || member.nationalityCode || member.nationality_code),
      ].some((value) => searchable(value).includes(term));
      const date = item.startDate || item.start_date || '';
      return matchesQuery && (!statusFilter || item.status === statusFilter) && (!yearFilter || date.slice(0, 4) === yearFilter);
    });
  }, [items, partnerId, partnerFor, partnerName, partnerCountry, query, statusFilter, yearFilter]);

  function openCreate() {
    setError('');
    setEditing(null);
    setForm(emptyForm(inChargeUserId, partnerId));
    setFormOpen(true);
  }

  function openEdit(item) {
    setError('');
    setEditing(item);
    setFormOpen(true);
    setForm({
      ...emptyForm(item.inChargeUserId || item.in_charge_user_id || inChargeUserId),
      delegationCode: item.delegationCode || item.delegation_code || item.externalReference || item.external_reference || '',
      delegationName: item.delegationName || item.delegation_name || '',
      partnerId: item.partnerId || item.partner_id || partnerId || '',
      purpose: item.purpose || '',
      startDate: item.startDate || item.start_date || '',
      endDate: item.endDate || item.end_date || '',
      location: item.location || '',
      status: item.status || 'PLANNED',
      inChargeUserId: item.inChargeUserId || item.in_charge_user_id || inChargeUserId,
      notes: item.notes || '',
      attachmentsText: (item.attachments || []).map((attachment) => typeof attachment === 'string' ? attachment : attachment.fileName || attachment.name || '').filter(Boolean).join('\n'),
      members: (item.members || []).map((member) => ({
        ...member,
        fullName: member.fullName || member.full_name || '',
        nationality: member.nationality || member.nationalityName || member.nationality_name || member.nationalityCode || member.nationality_code || '',
        position: member.position || '',
        organization: member.organization || '',
        isRepresentative: Boolean(member.isRepresentative ?? member.is_representative),
      })),
    });
    setForm((current) => ({ ...current, members: current.members.length ? current.members : [emptyMember(), emptyMember()] }));
  }

  function changeMember(index, field, value) {
    setForm((current) => ({
      ...current,
      members: current.members.map((member, memberIndex) => {
        if (field === 'isRepresentative' && value) return { ...member, isRepresentative: memberIndex === index };
        return memberIndex === index ? { ...member, [field]: value } : member;
      }),
    }));
  }

  async function save(event) {
    event.preventDefault();
    const members = form.members.filter((member) => member.fullName.trim());
    if ((!partnerId && !form.partnerId) || !form.delegationName.trim() || !form.startDate || !form.endDate || form.endDate < form.startDate || members.length < 2 || members.length > 5 || members.filter((member) => member.isRepresentative).length > 1) {
      setError(!partnerId && !form.partnerId ? 'Chọn đối tác cho đoàn khách.' : 'Nhập tên đoàn, ngày đến/rời đi hợp lệ, từ 2 đến 5 thành viên và tối đa một trưởng đoàn.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      delegationCode: form.delegationCode.trim(),
      externalReference: form.delegationCode.trim(),
      delegationType: editing?.delegationType || editing?.delegation_type || 'INCOMING',
      delegationName: form.delegationName.trim(),
      partnerId: partnerId || form.partnerId,
      inChargeUserId: form.inChargeUserId || partnerFor({ partnerId: form.partnerId }).inChargeUserId,
      attachments: form.attachmentsText.split(/\r?\n/).map((name) => name.trim()).filter(Boolean),
      members: members.map((member, index) => ({ ...member, sortOrder: index + 1 })),
      guestCount: members.length,
    };
    delete payload.attachmentsText;
    try {
      if (editing) await delegationsApi.update(editing.id, payload);
      else await delegationsApi.createForPartner(payload.partnerId, payload);
      await load();
      setEditing(null);
      setFormOpen(false);
    } catch (err) { setError(getError(err)); }
    finally { setSaving(false); }
  }

  async function remove() {
    if (!deleteTarget) return;
    try {
      await delegationsApi.remove(deleteTarget.id);
      await load();
      if (String(detailId) === String(deleteTarget.id)) setDetailId(null);
      setDeleteTarget(null);
    } catch (err) { setError(getError(err)); setDeleteTarget(null); }
  }

  const detail = items.find((item) => String(item.id) === String(detailId));
  const detailPartner = detail ? partnerFor(detail) : null;

  return <section className="partner-delegations">
    <header className="partner-delegations-heading"><div><h2>Đoàn khách đến</h2><p>{partnerId ? 'Đoàn và thành viên được ghi nhận theo hồ sơ đối tác này.' : 'Danh sách đoàn khách đến của tất cả đối tác.'}</p></div><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Thêm đoàn</button></header>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {formOpen && <form className="delegation-form" onSubmit={save}>
      <div className="delegation-form-heading"><h3>{editing ? 'Chỉnh sửa đoàn khách' : 'Thông tin đoàn khách'}</h3><button type="button" onClick={() => setFormOpen(false)} aria-label="Đóng">×</button></div>
      <div className="delegation-form-grid">
        {!partnerId && <label>Đối tác *<select value={form.partnerId} onChange={(e) => { const related = partnersById.get(e.target.value); setForm({ ...form, partnerId: e.target.value, inChargeUserId: related?.inChargeUserId || related?.in_charge_user_id || '' }); }}><option value="">Chọn đối tác</option>{partners.map((item) => <option key={item.id} value={item.id}>{item.partnerName || item.partner_name || item.name}</option>)}</select></label>}
        <label>Mã đoàn<input value={form.delegationCode} onChange={(e) => setForm({ ...form, delegationCode: e.target.value })} maxLength={100} /></label>
        <label>Tên đoàn *<input value={form.delegationName} onChange={(e) => setForm({ ...form, delegationName: e.target.value })} maxLength={255} /></label>
        <label>Ngày đến *<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
        <label>Ngày rời đi *<input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
        <label>Địa điểm<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} maxLength={255} /></label>
        <label>Trạng thái<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="delegation-purpose">Mục đích / nội dung<textarea rows="3" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></label>
        <label className="delegation-purpose">Ghi chú<textarea rows="2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        <label className="delegation-purpose">Tệp đính kèm (tên tệp giả lập, mỗi dòng một tệp)<textarea rows="2" value={form.attachmentsText} onChange={(e) => setForm({ ...form, attachmentsText: e.target.value })} /></label>
      </div>
      <div className="delegation-members-heading"><h4>Thành viên đoàn (2–5)</h4><button type="button" className="partner-secondary-button" disabled={form.members.length >= 5} onClick={() => setForm((current) => ({ ...current, members: [...current.members, emptyMember()] }))}>＋ Thêm thành viên</button></div>
      <div className="delegation-member-list">{form.members.map((member, index) => <div className="delegation-member-row" key={member.id || index}>
        <label>Họ và tên *<input value={member.fullName} onChange={(e) => changeMember(index, 'fullName', e.target.value)} /></label>
        <label>Quốc tịch<input value={member.nationality} onChange={(e) => changeMember(index, 'nationality', e.target.value)} placeholder="Nhập tên quốc gia" maxLength={100} /></label>
        <label>Chức vụ<input value={member.position} onChange={(e) => changeMember(index, 'position', e.target.value)} /></label>
        <label>Đơn vị<input value={member.organization} onChange={(e) => changeMember(index, 'organization', e.target.value)} /></label>
        <label className="delegation-representative"><input type="checkbox" checked={member.isRepresentative} onChange={(e) => changeMember(index, 'isRepresentative', e.target.checked)} /> Trưởng đoàn</label>
        <button type="button" className="delegation-remove-member" aria-label={`Bỏ thành viên ${index + 1}`} disabled={form.members.length <= 2} onClick={() => setForm((current) => ({ ...current, members: current.members.filter((_, memberIndex) => memberIndex !== index) }))}>×</button>
      </div>)}</div>
      <div className="delegation-form-actions"><button type="button" className="partner-secondary-button" onClick={() => setFormOpen(false)}>Hủy</button><button type="submit" className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đoàn'}</button></div>
    </form>}
    <div className="delegation-filters">
      <label>Tìm đoàn / đối tác / quốc gia<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nhập tên, mã đoàn hoặc quốc gia" /></label>
      <label>Trạng thái<select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">Tất cả trạng thái</option>{STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Năm<select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}><option value="">Tất cả năm</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
    </div>
    <div className="partner-table-card delegation-table-card">{loading ? <div className="partner-loading">Đang tải danh sách đoàn…</div> : filteredItems.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>MÃ / TÊN ĐOÀN</th><th>ĐỐI TÁC</th><th>THỜI GIAN</th><th>THÀNH VIÊN</th><th>TRẠNG THÁI</th><th /></tr></thead><tbody>{filteredItems.map((item) => <tr key={item.id}>
      <td><strong>{item.delegationName || item.delegation_name}</strong><small>{item.delegationCode || item.delegation_code || 'Chưa có mã'}</small></td>
      <td>{partnerId ? partnerName || 'Đối tác' : partnerFor(item).name}</td>
      <td>{formatDate(item.startDate || item.start_date)} – {formatDate(item.endDate || item.end_date)}</td>
      <td>{item.members?.length ?? item.guestCount ?? item.guest_count ?? 0}</td>
      <td>{statusLabel(item.status)}</td>
      <td><div className="partner-row-actions"><button type="button" title="Xem chi tiết" aria-label={`Xem chi tiết ${item.delegationName || item.delegation_name}`} onClick={() => setDetailId(String(detailId) === String(item.id) ? null : item.id)}>⌕</button><button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa đoàn" onClick={() => openEdit(item)}>✎</button><button type="button" title="Xóa mềm" aria-label="Xóa đoàn" onClick={() => setDeleteTarget(item)}>⌫</button></div></td>
    </tr>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">♧</span><h2>{items.length ? 'Không có đoàn phù hợp' : 'Chưa có đoàn khách'}</h2><p>{items.length ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Thêm đoàn đến để lưu thông tin chuyến thăm và thành phần đoàn cho đối tác.'}</p>{!items.length && <button type="button" className="partner-secondary-button" onClick={openCreate}>＋ Thêm đoàn</button>}</div>}</div>
    {detail && <section className="delegation-detail" aria-label={`Chi tiết ${detail.delegationName}`}>
      <header><div><h3>{detail.delegationName}</h3><p>{detail.delegationCode || 'Chưa có mã'} · {detailPartner?.name}</p></div><button type="button" onClick={() => setDetailId(null)} aria-label="Đóng chi tiết">×</button></header>
      <div className="delegation-detail-grid"><p><strong>Trạng thái:</strong> {statusLabel(detail.status)}</p><p><strong>Thời gian:</strong> {formatDate(detail.startDate)} – {formatDate(detail.endDate)}</p><p><strong>Địa điểm:</strong> {detail.location || '—'}</p><p><strong>Mục đích:</strong> {detail.purpose || '—'}</p><p><strong>Ghi chú:</strong> {detail.notes || '—'}</p><p><strong>Tệp đính kèm:</strong> {detail.attachments?.length ? detail.attachments.map((file, index) => <span key={index}>{typeof file === 'string' ? file : file.fileName || file.name}</span>) : '—'}</p></div>
      <h4>Thành viên</h4><div className="delegation-detail-members">{(detail.members || []).map((member) => <article key={member.id || member.sortOrder}><strong>{member.fullName || member.full_name}</strong>{member.isRepresentative || member.is_representative ? <span>Trưởng đoàn</span> : null}<p>{[member.position, member.organization, member.nationality || member.nationalityName || member.nationality_name].filter(Boolean).join(' · ') || '—'}</p>{maskPassport(member.passportNumber || member.passport_number) && <small>Hộ chiếu: {maskPassport(member.passportNumber || member.passport_number)}</small>}</article>)}</div>
    </section>}
    <ConfirmDialog open={Boolean(deleteTarget)} title="Xóa mềm đoàn khách?" onCancel={() => setDeleteTarget(null)} onConfirm={remove}>Thông tin đoàn “{deleteTarget?.delegationName || deleteTarget?.delegation_name}” sẽ được ẩn khỏi danh sách mock, không xóa khỏi bộ nhớ trình duyệt.</ConfirmDialog>
  </section>;
}
