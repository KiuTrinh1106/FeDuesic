import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';
import { ChevronIcon, TrashIcon } from '../common/ActionIcons';
import delegationsApi from '../../features/partners/delegationsApi';
import documentsApi from '../../features/documents/documentsApi';
import { NATIONALITY_OPTIONS, nationalityCode } from '../../features/partners/delegationUtils';
import partnersApi from '../../features/partners/partnersApi';
import countryName from '../../utils/countryName';
import formatDate from '../../utils/formatDate';
import { createDelegationReport, validateDelegationReport } from '../../features/partners/delegationReport';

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
const rowsOf = (result) => Array.isArray(result) ? result : result?.items || result?.content || [];
const partnerIdsOf = (item) => {
  const ids = item.partnerIds || item.partner_ids;
  const related = item.partners || item.delegationPartners || item.delegation_partners || [];
  return ids?.length ? ids : related.map((row) => row.partnerId ?? row.partner_id ?? row.partner?.id ?? row.id).filter((value) => value != null)
    .concat(!related.length && (item.partnerId ?? item.partner_id) != null ? [item.partnerId ?? item.partner_id] : []);
};
const documentName = (item) => item.fileName || item.file_name || item.name || `Tài liệu #${item.id}`;
const genderName = (gender) => ({ MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }[gender] || gender || '');
const formatVisitDateText = (item) => {
  const start = formatDate(item.startDate || item.start_date);
  const end = formatDate(item.endDate || item.end_date);
  return end && end !== start ? `${start} – ${end}` : start;
};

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
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const detailRequest = useRef(0);
  const detailPanelRef = useRef(null);
  const [query, setQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [selectedReportIds, setSelectedReportIds] = useState([]);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [documentDate, setDocumentDate] = useState('');
  const [reportError, setReportError] = useState('');
  const [exporting, setExporting] = useState(false);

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

  useEffect(() => {
    if (detailId) detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [detailId]);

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

  async function openDetail(item) {
    if (String(detailId) === String(item.id)) {
      detailRequest.current += 1;
      setDetailId(null);
      setDetailLoading(false);
      setDetailError('');
      return;
    }
    const requestId = ++detailRequest.current;
    setDetailId(item.id);
    setDetailLoading(true);
    setDetailError('');
    try {
      const fullDelegation = await delegationsApi.get(item.id);
      setItems((current) => current.map((row) => String(row.id) === String(item.id) ? fullDelegation : row));
    } catch (err) {
      if (requestId === detailRequest.current) setDetailError(getError(err));
    } finally {
      if (requestId === detailRequest.current) setDetailLoading(false);
    }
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
  const detailPartners = detail ? partnerIdsOf(detail).map((id) => partnersById.get(String(id))).filter(Boolean) : [];
  const outgoingDocuments = documents.filter((document) => {
    const type = document.docType || document.doc_type;
    const selected = String(document.id) === String(form.outgoingDocumentId);
    return (document.status !== 'ARCHIVED' || selected) && (type === 'OUTGOING_DOC' || selected);
  });
  const detailDocumentId = detail?.outgoingDocumentId ?? detail?.outgoing_document_id;
  const detailDocument = documents.find((document) => String(document.id) === String(detailDocumentId))
    || detail?.outgoingDocument
    || detail?.outgoing_document;

  const reportCandidates = useMemo(() => items.filter((item) => {
    if ((item.delegationType || item.delegation_type || 'INCOMING') !== 'INCOMING') return false;
    const start = item.startDate || item.start_date || '';
    const end = item.endDate || item.end_date || start;
    return (!reportStartDate || end >= reportStartDate) && (!reportEndDate || start <= reportEndDate);
  }), [items, reportStartDate, reportEndDate]);
  const selectedReportDelegations = useMemo(
    () => reportCandidates.filter((item) => selectedReportIds.includes(String(item.id))),
    [reportCandidates, selectedReportIds],
  );

  function openReport() {
    setReportError('');
    setReportOpen(true);
    setReportStartDate('');
    setReportEndDate('');
    setSelectedReportIds([]);
    setReferenceNumber('');
    setDocumentDate('');
  }

  function toggleReportDelegation(id) {
    setReportError('');
    const key = String(id);
    setSelectedReportIds((current) => current.includes(key) ? current.filter((value) => value !== key) : [...current, key]);
  }

  async function exportReport() {
    setReportError('');
    if (reportStartDate && reportEndDate && reportEndDate < reportStartDate) {
      setReportError('Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.');
      return;
    }
    if (!selectedReportDelegations.length) {
      setReportError('Chọn ít nhất một đoàn trong khoảng thời gian.');
      return;
    }
    const validationErrors = validateDelegationReport(selectedReportDelegations);
    if (validationErrors.length) {
      setReportError(validationErrors.join('\n'));
      return;
    }
    setExporting(true);
    try {
      await createDelegationReport({ delegations: selectedReportDelegations, referenceNumber, documentDate });
    } catch (err) {
      setReportError(getError(err));
    } finally {
      setExporting(false);
    }
  }

  return <section className="partner-delegations">
    <header className="partner-delegations-heading"><div><h2>Đoàn khách đến</h2><p>{partnerId ? 'Đoàn và thành viên được ghi nhận theo hồ sơ đối tác này.' : 'Danh sách đoàn khách đến của tất cả đối tác.'}</p></div><div className="partner-delegations-actions"><button type="button" className="partner-secondary-button" onClick={openReport}>Tạo thông báo đoàn khách (Word)</button><button type="button" className="partner-primary-button" onClick={openCreate}>＋ Thêm đoàn</button></div></header>
    {error && <div className="partner-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Đóng">×</button></div>}
    {reportOpen && <section className="delegation-report" aria-label="Tạo thông báo đoàn khách Word">
      <header className="delegation-report-heading"><div><h3>Tạo thông báo đoàn khách (Word)</h3><p>Chọn khoảng thời gian, các đoàn cần gộp và nhập số hiệu văn bản.</p></div><button type="button" onClick={() => setReportOpen(false)} aria-label="Đóng">×</button></header>
      {reportError && <div className="partner-alert report-alert" role="alert"><span style={{ whiteSpace: 'pre-line' }}>{reportError}</span><button type="button" onClick={() => setReportError('')} aria-label="Đóng">×</button></div>}
      <div className="delegation-report-grid">
        <label>Từ ngày<input type="date" value={reportStartDate} onChange={(e) => { setReportStartDate(e.target.value); setSelectedReportIds([]); }} /></label>
        <label>Đến ngày<input type="date" value={reportEndDate} onChange={(e) => { setReportEndDate(e.target.value); setSelectedReportIds([]); }} /></label>
        <label>Số hiệu văn bản (viết tay sau)<input value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} placeholder="Để trống để viết tay" /></label>
        <label>Ngày văn bản (viết tay sau)<input type="date" value={documentDate} onChange={(e) => setDocumentDate(e.target.value)} /></label>
      </div>
      <div className="delegation-report-picker">
        <h4>Đoàn khách trong khoảng thời gian</h4>
        {reportCandidates.length ? reportCandidates.map((item) => {
          const selected = selectedReportIds.includes(String(item.id));
          return <label key={item.id} className={selected ? 'selected' : ''}>
            <input type="checkbox" checked={selected} onChange={() => toggleReportDelegation(item.id)} />
            <span><strong>{item.delegationName || item.delegation_name}</strong><small>{partnerFor(item).name} · {formatDate(item.startDate || item.start_date)} – {formatDate(item.endDate || item.end_date)} · {(item.members || []).length} thành viên</small></span>
          </label>;
        }) : <p>Không có đoàn khách đến trong khoảng thời gian đã chọn.</p>}
      </div>
      {selectedReportDelegations.length > 0 && <div className="delegation-report-preview">
        <h4>Bản xem trước</h4>
        <p><strong>{selectedReportDelegations.reduce((total, item) => total + (item.members?.length || 0), 0)} khách</strong> từ {selectedReportDelegations.length} đoàn sẽ được tổng hợp trong danh sách thành viên.</p>
        {selectedReportDelegations.map((item) => <article key={item.id}>
          <strong>{item.delegationName || item.delegation_name}</strong>
          <span>{partnerFor(item).name} · {formatVisitDateText(item)}</span>
          <p>{item.purpose || 'Chưa có nội dung làm việc'}</p>
        </article>)}
      </div>}
      <div className="delegation-report-actions"><button type="button" className="partner-secondary-button" onClick={() => setReportOpen(false)}>Hủy</button><button type="button" className="partner-primary-button" disabled={exporting} onClick={exportReport}>{exporting ? 'Đang tạo Word…' : 'Tạo và tải Word'}</button></div>
    </section>}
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
    <div className="partner-table-card delegation-table-card">{loading ? <div className="partner-loading">Đang tải danh sách đoàn…</div> : filteredItems.length ? <div className="partner-table-scroll"><table className="partner-table"><thead><tr><th>MÃ / TÊN ĐOÀN</th><th>ĐỐI TÁC</th><th>THỜI GIAN</th><th>THÀNH VIÊN</th><th /></tr></thead><tbody>{filteredItems.map((item) => <Fragment key={item.id}>
    <tr>
      <td><button type="button" className="delegation-name-link" onClick={() => openDetail(item)} aria-expanded={String(detailId) === String(item.id)} aria-label={`Xem chi tiết đoàn ${item.delegationName || item.delegation_name}`}><strong>{item.delegationName || item.delegation_name}</strong></button><small>{item.delegationCode || item.delegation_code || 'Chưa có mã'}</small></td>
      <td>{partnerFor(item).name}</td>
      <td>{formatDate(item.startDate || item.start_date)} – {formatDate(item.endDate || item.end_date)}</td>
      <td>{item.members?.length ?? 0}</td>
      <td><div className="partner-row-actions"><button type="button" className="delegation-toggle-button" title={String(detailId) === String(item.id) ? 'Thu gọn chi tiết' : 'Mở rộng chi tiết'} aria-label={String(detailId) === String(item.id) ? 'Thu gọn chi tiết' : `Mở rộng chi tiết ${item.delegationName || item.delegation_name}`} aria-expanded={String(detailId) === String(item.id)} onClick={() => openDetail(item)}>{String(detailId) === String(item.id) ? 'Thu gọn' : 'Mở rộng'}<ChevronIcon /></button><button type="button" title="Chỉnh sửa" aria-label="Chỉnh sửa đoàn" onClick={() => openEdit(item)}>✎</button><button type="button" title="Xóa mềm" aria-label="Xóa đoàn" onClick={() => setDeleteTarget(item)}><TrashIcon /></button></div></td>
    </tr>
    {detail && String(detail.id) === String(item.id) && <tr key={`${item.id}-detail`} className="delegation-detail-row"><td colSpan={5} className="delegation-detail-inline-cell"><section ref={detailPanelRef} className="delegation-detail" aria-label={`Chi tiết ${detail.delegationName || detail.delegation_name}`} aria-live="polite" tabIndex={-1}>
      <header className="delegation-detail-heading">
        <div>
          <p className="delegation-detail-eyebrow">CHI TIẾT ĐOÀN KHÁCH · #{detail.id}</p>
          <h3>{detail.delegationName || detail.delegation_name}</h3>
          <p>{detail.externalReference || detail.external_reference || detail.delegationCode || detail.delegation_code || 'Chưa có mã đoàn'}</p>
        </div>
        <button type="button" onClick={() => openDetail(detail)} aria-label="Thu gọn chi tiết">×</button>
      </header>
      {detailLoading && <p className="delegation-detail-status" role="status">Đang tải đầy đủ thông tin đoàn và thành viên…</p>}
      {detailError && <p className="delegation-detail-error" role="alert">{detailError}</p>}
      <section className="delegation-detail-section" aria-labelledby="delegation-basic-info">
        <h4 id="delegation-basic-info">Thông tin đoàn</h4>
        <dl className="delegation-detail-grid">
          <div><dt>ID đoàn</dt><dd>{detail.id}</dd></div>
          <div><dt>Mã đoàn / số tham chiếu</dt><dd>{detail.externalReference || detail.external_reference || detail.delegationCode || detail.delegation_code || '—'}</dd></div>
          <div><dt>Tên đoàn</dt><dd>{detail.delegationName || detail.delegation_name || '—'}</dd></div>
          <div><dt>Loại đoàn</dt><dd>{detail.delegationType || detail.delegation_type || '—'}</dd></div>
          <div><dt>Đối tác liên quan</dt><dd>{detailPartners.length ? detailPartners.map((partner) => <span className="delegation-detail-related" key={partner.id}>{partner.partnerName || partner.partner_name || partner.name} · {countryName(partner.country || partner.countryCode || partner.country_code)} (ID: {partner.id})</span>) : partnerFor(detail).name}</dd></div>
          <div><dt>Ngày bắt đầu</dt><dd>{formatDate(detail.startDate || detail.start_date)}</dd></div>
          <div><dt>Ngày kết thúc</dt><dd>{formatDate(detail.endDate || detail.end_date)}</dd></div>
          <div><dt>Mục đích / nội dung</dt><dd>{detail.purpose || '—'}</dd></div>
          <div><dt>Công văn đi liên kết</dt><dd>{detailDocument ? `${documentName(detailDocument)}${(detailDocument.referenceNumber || detailDocument.reference_number) ? ` · ${detailDocument.referenceNumber || detailDocument.reference_number}` : ''} (ID: ${detailDocumentId})` : detailDocumentId ? `ID: ${detailDocumentId}` : '—'}</dd></div>
          <div><dt>Người tạo (ID)</dt><dd>{detail.createdBy ?? detail.created_by ?? '—'}</dd></div>
          <div><dt>Ngày tạo</dt><dd>{detail.createdAt || detail.created_at ? formatDate(detail.createdAt || detail.created_at, { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</dd></div>
          <div><dt>Cập nhật lần cuối</dt><dd>{detail.updatedAt || detail.updated_at ? formatDate(detail.updatedAt || detail.updated_at, { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</dd></div>
          <div><dt>Trạng thái xóa mềm</dt><dd>{detail.isDeleted || detail.is_deleted ? 'Đã xóa mềm' : 'Đang hoạt động'}</dd></div>
          <div><dt>Ngày xóa</dt><dd>{detail.deletedAt || detail.deleted_at ? formatDate(detail.deletedAt || detail.deleted_at, { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</dd></div>
        </dl>
      </section>
      <section className="delegation-detail-section" aria-labelledby="delegation-members-title">
        <h4 id="delegation-members-title">Thành viên ({(detail.members || detail.delegationMembers || detail.delegation_members || []).length})</h4>
        <div className="delegation-detail-members">{(detail.members || detail.delegationMembers || detail.delegation_members || []).map((member, index) => {
          const ordinal = member.ordinalNumber ?? member.ordinal_number ?? index + 1;
          const nationality = member.nationalityCode || member.nationality_code || member.nationality || member.nationalityName || member.nationality_name;
          const passport = member.passportNumber || member.passport_number || '';
          const isRepresentative = member.isRepresentative ?? member.is_representative;
          return <article key={member.id || ordinal}>
            <header><strong>{member.fullName || member.full_name || 'Chưa có họ tên'}</strong>{isRepresentative ? <span>Trưởng đoàn</span> : null}</header>
            <dl>
              <div><dt>Thứ tự</dt><dd>{ordinal}</dd></div>
              <div><dt>ID thành viên</dt><dd>{member.id || '—'}</dd></div>
              <div><dt>Ngày sinh</dt><dd>{formatDate(member.dateOfBirth || member.date_of_birth || member.dob)}</dd></div>
              <div><dt>Giới tính</dt><dd>{genderName(member.gender) || '—'}</dd></div>
              <div><dt>Quốc tịch</dt><dd>{nationality ? `${countryName(nationality)} (${nationality})` : '—'}</dd></div>
              <div><dt>Số hộ chiếu</dt><dd>{passport || '—'}</dd></div>
              <div><dt>Chức vụ</dt><dd>{member.position || '—'}</dd></div>
              <div><dt>Đơn vị</dt><dd>{member.organization || '—'}</dd></div>
              <div><dt>Đại diện đoàn</dt><dd>{isRepresentative ? 'Có' : 'Không'}</dd></div>
              <div><dt>Ngày tạo</dt><dd>{member.createdAt || member.created_at ? formatDate(member.createdAt || member.created_at, { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</dd></div>
            </dl>
          </article>;
        })}</div>
      </section>
    </section></td></tr>}
    </Fragment>)}</tbody></table></div> : <div className="partner-empty"><span aria-hidden="true">♧</span><h2>{items.length ? 'Không có đoàn phù hợp' : 'Chưa có đoàn khách'}</h2><p>{items.length ? 'Thử đổi từ khóa hoặc bộ lọc.' : 'Thêm đoàn đến để lưu thông tin chuyến thăm và thành phần đoàn cho đối tác.'}</p>{!items.length && <button type="button" className="partner-secondary-button" onClick={openCreate}>＋ Thêm đoàn</button>}</div>}</div>
    <ConfirmDialog open={Boolean(deleteTarget)} title="Xóa mềm đoàn khách?" onCancel={() => setDeleteTarget(null)} onConfirm={remove}>Thông tin đoàn “{deleteTarget?.delegationName || deleteTarget?.delegation_name}” sẽ được ẩn khỏi danh sách mock, không xóa khỏi bộ nhớ trình duyệt.</ConfirmDialog>
  </section>;
}
