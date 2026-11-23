import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';
import delegationsApi from '../../features/partners/delegationsApi';
import documentsApi from '../../features/documents/documentsApi';
import { NATIONALITY_OPTIONS, nationalityCode } from '../../features/partners/delegationUtils';
import partnersApi from '../../features/partners/partnersApi';
import countryName from '../../utils/countryName';
import formatDate from '../../utils/formatDate';

const emptyMember = () => ({ fullName: '', dateOfBirth: '', gender: '', nationalityCode: '', passportNumber: '', position: '', organization: '', isRepresentative: false });
const emptyForm = (partnerId) => ({
  delegationCode: '',
  delegationName: '',
  partnerIds: partnerId ? [String(partnerId)] : [],
  purpose: '',
  startDate: '',
  endDate: '',
  outgoingDocumentId: '',
  members: [emptyMember(), emptyMember()],
});
const getError = (error) => error?.response?.data?.message || error?.message || 'Không thể thực hiện thao tác.';
const searchable = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('vi');
const maskPassport = (value) => value ? `••••${String(value).slice(-4)}` : '';
const rowsOf = (result) => Array.isArray(result) ? result : result?.items || result?.content || [];
const partnerIdsOf = (item) => {
  const ids = item.partnerIds || item.partner_ids;
  const related = item.partners || item.delegationPartners || item.delegation_partners || [];
  return ids?.length ? ids : related.map((row) => row.partnerId ?? row.partner_id ?? row.partner?.id ?? row.id).filter((value) => value != null)
    .concat(!related.length && (item.partnerId ?? item.partner_id) != null ? [item.partnerId ?? item.partner_id] : []);
};
const documentName = (item) => item.fileName || item.file_name || item.name || `Tài liệu #${item.id}`;
const genderName = (gender) => ({ MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }[gender] || gender || '');

export default function PartnerDelegationsPanel({ partnerId, partnerName = '', partnerCountry = '' }) {
  const [items, setItems] = useState([]);
  const [partners, setPartners] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(() => emptyForm(partnerId));
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [query, setQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const load = useCallback(async () => {
    const result = partnerId ? await delegationsApi.listForPartner(partnerId) : await delegationsApi.list();
    setItems(rowsOf(result));
  }, [partnerId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      partnerId ? delegationsApi.listForPartner(partnerId) : delegationsApi.list(),
      partnersApi.list(),
      documentsApi.list(),
    ])
      .then(([delegationResult, partnerResult, documentResult]) => {
        if (!active) return;
        setItems(rowsOf(delegationResult));
        setPartners(rowsOf(partnerResult));
        setDocuments(rowsOf(documentResult));
      })
      .catch((err) => { if (active) setError(getError(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [partnerId]);

  const partnersById = useMemo(() => new Map(partners.map((item) => [String(item.id), item])), [partners]);
  const partnerFor = useCallback((item) => {
    const related = partnerIdsOf(item).map((id) => partnersById.get(String(id))).filter(Boolean);
    const countries = related.map((partner) => partner.country || partner.countryName || partner.country_name || partner.countryCode || partner.country_code).filter(Boolean);
    return {
      name: related.map((partner) => partner.partnerName || partner.partner_name || partner.name).filter(Boolean).join(', ') || item.partnerNames?.join(', ') || partnerName || 'Đối tác',
      country: countries.map(countryName).join(', ') || partnerCountry,
    };
  }, [partnersById, partnerName, partnerCountry]);
  const years = useMemo(() => [...new Set(items.map((item) => String(item.startDate || item.start_date || '').slice(0, 4)).filter(Boolean))].sort().reverse(), [items]);
  const filteredItems = useMemo(() => {
    const term = searchable(query.trim());
    return items.filter((item) => {
      const members = item.members || [];
      const matchesQuery = !term || [
        item.delegationName, item.delegationCode, item.delegation_name, item.delegation_code,
        partnerFor(item).name,
        partnerFor(item).country,
        ...members.flatMap((member) => {
          const nationality = member.nationalityCode || member.nationality_code || member.nationality;
          return [nationality, nationality && countryName(nationality)];
        }),
      ].some((value) => searchable(value).includes(term));
      const date = item.startDate || item.start_date || '';
      return matchesQuery && (!yearFilter || date.slice(0, 4) === yearFilter);
    });
  }, [items, partnerFor, query, yearFilter]);

  function openCreate() {
    setError('');
    setEditing(null);
    setForm(emptyForm(partnerId));
    setFormOpen(true);
  }

  function openEdit(item) {
    setError('');
    setEditing(item);
    setFormOpen(true);
    setForm({
      ...emptyForm(partnerId),
      delegationCode: item.delegationCode || item.delegation_code || item.externalReference || item.external_reference || '',
      delegationName: item.delegationName || item.delegation_name || '',
      partnerIds: partnerIdsOf(item).map(String),
      purpose: item.purpose || '',
      startDate: item.startDate || item.start_date || '',
      endDate: item.endDate || item.end_date || '',
      outgoingDocumentId: item.outgoingDocumentId ?? item.outgoing_document_id ?? '',
      members: (item.members || []).map((member) => ({
        ...member,
        fullName: member.fullName || member.full_name || '',
        dateOfBirth: member.dateOfBirth || member.date_of_birth || member.dob || '',
        gender: member.gender || '',
        nationalityCode: nationalityCode(member.nationalityCode || member.nationality_code || member.nationality || member.nationalityName || member.nationality_name),
        passportNumber: member.passportNumber || member.passport_number || '',
        position: member.position || '',
        organization: member.organization || '',
        isRepresentative: Boolean(member.isRepresentative ?? member.is_representative),
      })),
    });
    setForm((current) => ({ ...current, members: current.members.length ? current.members : [emptyMember(), emptyMember()] }));
  }

  function togglePartner(id) {
    setForm((current) => {
      const selected = current.partnerIds.map(String);
      if (String(id) === String(partnerId)) return current;
      return { ...current, partnerIds: selected.includes(String(id)) ? selected.filter((value) => value !== String(id)) : [...selected, String(id)] };
    });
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
    if (!form.partnerIds.length || !form.delegationName.trim() || !form.startDate || (form.endDate && form.endDate < form.startDate) || members.length < 2 || members.length > 5 || members.filter((member) => member.isRepresentative).length > 1) {
      setError(!form.partnerIds.length ? 'Chọn ít nhất một đối tác cho đoàn khách.' : 'Nhập tên đoàn, ngày đến hợp lệ, ngày rời đi hợp lệ nếu có, từ 2 đến 5 thành viên và tối đa một trưởng đoàn.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      externalReference: form.delegationCode.trim() || null,
      delegationType: editing?.delegationType || editing?.delegation_type || 'INCOMING',
      delegationName: form.delegationName.trim(),
      partnerIds: form.partnerIds.map(Number),
      purpose: form.purpose.trim() || null,
      startDate: form.startDate,
      endDate: form.endDate || null,
      outgoingDocumentId: form.outgoingDocumentId ? Number(form.outgoingDocumentId) : null,
      members: members.map((member, index) => ({
        ...(member.id && /^\d+$/.test(String(member.id)) ? { id: Number(member.id) } : {}),
        fullName: member.fullName.trim(),
        dateOfBirth: member.dateOfBirth || null,
        gender: member.gender || null,
        nationalityCode: member.nationalityCode || null,
        passportNumber: member.passportNumber.trim() || null,
        position: member.position.trim() || null,
        organization: member.organization.trim() || null,
        isRepresentative: Boolean(member.isRepresentative),
        ordinalNumber: index + 1,
      })),
    };
    try {
      if (editing) await delegationsApi.update(editing.id, payload);
      else await delegationsApi.create(payload);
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
  const outgoingDocuments = documents.filter((document) => {
    const type = document.docType || document.doc_type;
    const selected = String(document.id) === String(form.outgoingDocumentId);
    return (document.status !== 'ARCHIVED' || selected) && (type === 'OUTGOING_DOC' || selected);
  });
  const detailDocumentId = detail?.outgoingDocumentId ?? detail?.outgoing_document_id;
  const detailDocument = documents.find((document) => String(document.id) === String(detailDocumentId))
    || detail?.outgoingDocument
    || detail?.outgoing_document;

  return <section className="partner-delegations">
    <header className="partner-delegations-heading"><div><h2>Đoàn khách đến</h2><p>{partnerId ? 'Đoàn và thành viên được ghi nhận theo hồ sơ đối tác này.' : 'Danh sách đoàn khách đến của tất cả đối tác.'}</p></div><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Thêm đoàn</button></header>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {formOpen && <form className="delegation-form" onSubmit={save}>
      <div className="delegation-form-heading"><h3>{editing ? 'Chỉnh sửa đoàn khách' : 'Thông tin đoàn khách'}</h3><button type="button" onClick={() => setFormOpen(false)} aria-label="Đóng">×</button></div>
      <div className="delegation-form-grid">
        <fieldset className="delegation-partner-picker"><legend>Đối tác liên quan *</legend><div>{partners.map((item) => { const selected = form.partnerIds.map(String).includes(String(item.id)); const fixed = String(item.id) === String(partnerId); return <label key={item.id}><input type="checkbox" checked={selected} disabled={fixed} onChange={() => togglePartner(item.id)} /><span>{item.partnerName || item.partner_name || item.name}</span></label>; })}</div>{!partners.length && <small>Chưa có hồ sơ đối tác.</small>}</fieldset>
        <label>Mã đoàn<input value={form.delegationCode} onChange={(e) => setForm({ ...form, delegationCode: e.target.value })} maxLength={255} /></label>
        <label>Tên đoàn *<input value={form.delegationName} onChange={(e) => setForm({ ...form, delegationName: e.target.value })} maxLength={255} /></label>
        <label>Ngày đến *<input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
        <label>Ngày rời đi<input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label>
        <label className="delegation-purpose">Mục đích / nội dung<textarea rows="3" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></label>
        <label className="delegation-purpose">Công văn đi<select value={form.outgoingDocumentId} onChange={(e) => setForm({ ...form, outgoingDocumentId: e.target.value })}><option value="">Chưa liên kết công văn</option>{outgoingDocuments.map((document) => <option key={document.id} value={document.id}>{documentName(document)}</option>)}</select></label>
      </div>
      <div className="delegation-members-heading"><h4>Thành viên đoàn (2–5)</h4><button type="button" className="partner-secondary-button" disabled={form.members.length >= 5} onClick={() => setForm((current) => ({ ...current, members: [...current.members, emptyMember()] }))}>＋ Thêm thành viên</button></div>
      <div className="delegation-member-list">{form.members.map((member, index) => <div className="delegation-member-row" key={member.id || index}>
        <label>Họ và tên *<input value={member.fullName} onChange={(e) => changeMember(index, 'fullName', e.target.value)} maxLength={255} /></label>
        <label>Ngày sinh<input type="date" value={member.dateOfBirth} onChange={(e) => changeMember(index, 'dateOfBirth', e.target.value)} /></label>
        <label>Giới tính<select value={member.gender} onChange={(e) => changeMember(index, 'gender', e.target.value)}><option value="">Chưa cung cấp</option><option value="MALE">Nam</option><option value="FEMALE">Nữ</option><option value="OTHER">Khác</option></select></label>
        <label>Quốc tịch<select value={member.nationalityCode} onChange={(e) => changeMember(index, 'nationalityCode', e.target.value)}><option value="">Chưa cung cấp</option>{member.nationalityCode && !NATIONALITY_OPTIONS.some((option) => option.code === member.nationalityCode) && <option value={member.nationalityCode}>{member.nationalityCode}</option>}{NATIONALITY_OPTIONS.map((option) => <option key={option.code} value={option.code}>{option.name}</option>)}</select></label>
        <label>Số hộ chiếu<input value={member.passportNumber} onChange={(e) => changeMember(index, 'passportNumber', e.target.value)} maxLength={50} autoComplete="off" /></label>
        <label>Chức vụ<input value={member.position} onChange={(e) => changeMember(index, 'position', e.target.value)} maxLength={255} /></label>
        <label>Đơn vị<input value={member.organization} onChange={(e) => changeMember(index, 'organization', e.target.value)} maxLength={255} /></label>
        <label className="delegation-representative"><input type="checkbox" checked={member.isRepresentative} onChange={(e) => changeMember(index, 'isRepresentative', e.target.checked)} /> Trưởng đoàn</label>
        <button type="button" className="delegation-remove-member" aria-label={`Bỏ thành viên ${index + 1}`} disabled={form.members.length <= 2} onClick={() => setForm((current) => ({ ...current, members: current.members.filter((_, memberIndex) => memberIndex !== index) }))}>×</button>
      </div>)}</div>
      <div className="delegation-form-actions"><button type="button" className="partner-secondary-button" onClick={() => setFormOpen(false)}>Hủy</button><button type="submit" className="partner-primary-button" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đoàn'}</button></div>
    </form>}
    <div className="delegation-filters">
      <label>Tìm đoàn / đối tác / quốc gia<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nhập tên, mã đoàn hoặc quốc gia" /></label>
      <label>Năm<select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}><option value="">Tất cả năm</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
    </div>
    <div className="partner-table-card delegation-table-card">{loading ? <div className="partner-loading">Đang tải danh sách đoàn…</div> : filteredItems.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>MÃ / TÊN ĐOÀN</th><th>ĐỐI TÁC</th><th>THỜI GIAN</th><th>THÀNH VIÊN</th><th /></tr></thead><tbody>{filteredItems.map((item) => <tr key={item.id}>
      <td><strong>{item.delegationName || item.delegation_name}</strong><small>{item.delegationCode || item.delegation_code || 'Chưa có mã'}</small></td>
      <td>{partnerFor(item).name}</td>
      <td>{formatDate(item.startDate || item.start_date)} – {formatDate(item.endDate || item.end_date)}</td>
      <td>{item.members?.length ?? 0}</td>
      <td><div className="partner-row-actions"><button type="button" title="Xem chi tiết" aria-label={`Xem chi tiết ${item.delegationName || item.delegation_name}`} onClick={() => setDetailId(String(detailId) === String(item.id) ? null : item.id)}>⌕</button><button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa đoàn" onClick={() => openEdit(item)}>✎</button><button type="button" title="Xóa mềm" aria-label="Xóa đoàn" onClick={() => setDeleteTarget(item)}>⌫</button></div></td>
    </tr>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">♧</span><h2>{items.length ? 'Không có đoàn phù hợp' : 'Chưa có đoàn khách'}</h2><p>{items.length ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Thêm đoàn đến để lưu thông tin chuyến thăm và thành phần đoàn cho đối tác.'}</p>{!items.length && <button type="button" className="partner-secondary-button" onClick={openCreate}>＋ Thêm đoàn</button>}</div>}</div>
    {detail && <section className="delegation-detail" aria-label={`Chi tiết ${detail.delegationName}`}>
      <header><div><h3>{detail.delegationName}</h3><p>{detail.delegationCode || 'Chưa có mã'} · {detailPartner?.name}</p></div><button type="button" onClick={() => setDetailId(null)} aria-label="Đóng chi tiết">×</button></header>
      <div className="delegation-detail-grid"><p><strong>Thời gian:</strong> {formatDate(detail.startDate)} – {formatDate(detail.endDate)}</p><p><strong>Mục đích:</strong> {detail.purpose || '—'}</p><p><strong>Công văn đi:</strong> {detailDocument ? <span>{documentName(detailDocument)}</span> : '—'}</p></div>
      <h4>Thành viên</h4><div className="delegation-detail-members">{(detail.members || []).map((member) => {
        const nationality = member.nationalityCode || member.nationality_code || member.nationality || member.nationalityName || member.nationality_name;
        const details = [genderName(member.gender), member.dateOfBirth && `Sinh ${formatDate(member.dateOfBirth)}`, nationality && countryName(nationality), member.position, member.organization].filter(Boolean);
        const passport = maskPassport(member.passportNumber || member.passport_number);
        return <article key={member.id || member.ordinalNumber || member.ordinal_number}><strong>{member.fullName || member.full_name}</strong>{member.isRepresentative || member.is_representative ? <span>Trưởng đoàn</span> : null}<p>{details.join(' · ') || '—'}</p>{passport && <small>Hộ chiếu: {passport}</small>}</article>;
      })}</div>
    </section>}
    <ConfirmDialog open={Boolean(deleteTarget)} title="Xóa mềm đoàn khách?" onCancel={() => setDeleteTarget(null)} onConfirm={remove}>Thông tin đoàn “{deleteTarget?.delegationName || deleteTarget?.delegation_name}” sẽ được ẩn khỏi danh sách mock, không xóa khỏi bộ nhớ trình duyệt.</ConfirmDialog>
  </section>;
}
