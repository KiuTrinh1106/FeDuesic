import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import FormField from '../components/common/FormField';
import AgreementWorkflowPanel from '../components/partners/AgreementWorkflowPanel';
import agreementsApi from '../features/partners/agreementsApi';
import { getDocumentName, getDocumentType, normalizeAgreement } from '../features/partners/agreementUtils';
import documentsApi from '../features/documents/documentsApi';
import { validateAgreement } from '../features/partners/validators';
import partnersApi from '../features/partners/partnersApi';

const emptyForm = { partnerIds: [], agreementType: 'MOU', referenceNumber: '', signingDate: '', effectiveDate: '', expirationDate: '', signatoryName: '', status: 'ACTIVE', documentId: '' };
const typeLabels = { MOU: 'MOU', MOA: 'MOA', AGREEMENT: 'Agreement' };
const errorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Không thể thực hiện thao tác. Vui lòng thử lại.';

function toForm(item) {
  const agreement = normalizeAgreement(item);
  return { partnerIds: agreement.partnerIds.map(String), agreementType: agreement.agreementType, referenceNumber: agreement.referenceNumber, signingDate: agreement.signingDate, effectiveDate: agreement.effectiveDate, expirationDate: agreement.expirationDate, signatoryName: agreement.signatoryName, status: agreement.status === 'TERMINATED' || agreement.status === 'ENDED' ? 'TERMINATED' : 'ACTIVE', documentId: agreement.documentId ? String(agreement.documentId) : '' };
}

export default function AgreementFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(() => ({ ...emptyForm, partnerIds: searchParams.get('partnerId') ? [searchParams.get('partnerId')] : [] }));
  const [partners, setPartners] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([partnersApi.list()]).then(([partnerResult]) => {
      if (!active) return;
      if (partnerResult.status === 'fulfilled') {
        const rows = Array.isArray(partnerResult.value) ? partnerResult.value : partnerResult.value?.items || partnerResult.value?.content || [];
        setPartners(rows);
      } else setNotice('Không tải được danh sách đối tác để chọn.');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const refreshDocuments = () => documentsApi.list().then((result) => {
      const rows = Array.isArray(result) ? result : result?.items || result?.content || [];
      if (active) setDocuments(rows);
    }).catch(() => { if (active) setNotice((current) => current || 'Không tải được kho tài liệu.'); });
    refreshDocuments();
    window.addEventListener('focus', refreshDocuments);
    return () => { active = false; window.removeEventListener('focus', refreshDocuments); };
  }, []);

  useEffect(() => {
    if (!editing) return undefined;
    let active = true;
    agreementsApi.get(id).then((item) => { if (active) setValues(toForm(item)); })
      .catch((error) => { if (active) setFormError(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id]);

  const eligibleDocuments = useMemo(() => documents.filter((doc) => {
    const docType = getDocumentType(doc);
    const isCurrentSelection = String(doc.id) === String(values.documentId);
    const isActive = !doc.status || doc.status === 'ACTIVE';
    return (isActive || isCurrentSelection) && (docType === values.agreementType || docType === 'AGREEMENT' || isCurrentSelection);
  }), [documents, values.agreementType, values.documentId]);

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  function togglePartner(partnerId) {
    setValues((current) => {
      const selected = current.partnerIds.map(String);
      const next = selected.includes(String(partnerId)) ? selected.filter((value) => value !== String(partnerId)) : [...selected, String(partnerId)];
      return { ...current, partnerIds: next };
    });
    setErrors((current) => ({ ...current, partnerIds: '' }));
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    const validation = validateAgreement(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setSaving(true);
    setFormError('');
    const payload = {
      partnerIds: values.partnerIds.map(Number),
      partnerNames: values.partnerIds.map((partnerId) => {
        const partner = partners.find((item) => String(item.id) === String(partnerId));
        return partner?.partnerName || partner?.partner_name || partner?.name || '';
      }),
      agreementType: values.agreementType,
      referenceNumber: values.referenceNumber.trim(),
      signingDate: values.signingDate || null,
      effectiveDate: values.effectiveDate,
      expirationDate: values.expirationDate,
      signatoryName: values.signatoryName.trim() || null,
      status: values.status,
      documentId: values.documentId ? Number(values.documentId) : null,
    };
    try {
      if (editing) await agreementsApi.update(id, payload); else await agreementsApi.create(payload);
      navigate('/agreements', { state: { agreementSaved: true } });
    } catch (error) {
      const message = errorMessage(error);
      if (error?.response?.status === 409 || /duplicate|unique|trùng|đã tồn tại/i.test(message)) setErrors((current) => ({ ...current, referenceNumber: 'Số hiệu này đã tồn tại. Vui lòng nhập số hiệu khác.' }));
      else setFormError(`Không thể lưu thỏa thuận: ${message}`);
    } finally { setSaving(false); }
  }

  if (loading) return <section className="partner-form-page"><div className="partner-loading">Đang tải thỏa thuận…</div></section>;
  const currentPartnerId = values.partnerIds[0] || searchParams.get('partnerId') || '';

  return <section className="partner-form-page agreement-form-page">
    <Link className="partner-back-link" to={currentPartnerId ? `/partners/${currentPartnerId}` : '/agreements'}>← {currentPartnerId ? 'Hồ sơ đối tác' : 'Danh sách thỏa thuận'}</Link>
    <div className="partner-form-heading"><div><h1>{editing ? 'Cập nhật MOU / MOA' : 'Thêm thỏa thuận mới'}</h1></div></div>
    {notice && <div className="document-config-note agreement-form-notice" role="status">{notice}</div>}
    {formError && <div className="partner-alert" role="alert">{formError}</div>}

    <form className="partner-form-card" onSubmit={submit} noValidate>
      <div className="partner-form-section"><h2>Thông tin thỏa thuận</h2><p>Số hiệu cần duy nhất. Ngày hết hạn được dùng để tự tính cảnh báo 30/60/90 ngày.</p><div className="partner-form-grid">
        <fieldset className="partner-form-field agreement-partner-picker" aria-invalid={Boolean(errors.partnerIds)}><legend>Đối tác liên quan *</legend><div>{partners.map((partner) => <label key={partner.id}><input type="checkbox" checked={values.partnerIds.map(String).includes(String(partner.id))} onChange={() => togglePartner(partner.id)} /><span>{partner.partnerName || partner.partner_name || partner.name}</span></label>)}</div>{errors.partnerIds && <small role="alert">{errors.partnerIds}</small>}</fieldset>
        <label className="partner-form-field"><span>Loại thỏa thuận *</span><select name="agreementType" value={values.agreementType} onChange={change}>{Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <FormField label="Số hiệu thỏa thuận *" name="referenceNumber" value={values.referenceNumber} onChange={change} error={errors.referenceNumber} placeholder="Ví dụ: DUE-SAK-2026-001" maxLength={100} />
        <FormField label="Đại diện ký phía đối tác" name="signatoryName" value={values.signatoryName} onChange={change} placeholder="Họ tên người ký" maxLength={100} />
        <FormField label="Ngày ký" name="signingDate" type="date" value={values.signingDate} onChange={change} error={errors.signingDate} />
        <FormField label="Ngày có hiệu lực *" name="effectiveDate" type="date" value={values.effectiveDate} onChange={change} error={errors.effectiveDate} />
        <FormField label="Ngày hết hạn *" name="expirationDate" type="date" value={values.expirationDate} onChange={change} error={errors.expirationDate} />
        <label className="partner-form-field"><span>Tình trạng thỏa thuận</span><select name="status" value={values.status} onChange={change}><option value="ACTIVE">Đang hiệu lực</option><option value="TERMINATED">Đã chấm dứt</option></select><small>“Đã hết hạn” được tự tính từ ngày hết hạn, không cần chọn thủ công.</small></label>
      </div></div>

      <div className="partner-form-section"><h2>Tài liệu bản final</h2><p>Chọn văn bản đã có trong kho. Nếu chưa tải lên, có thể mở kho ở thẻ mới rồi quay lại trang này.</p><div className="partner-form-grid">
        <label className="partner-form-field partner-form-span"><span>Liên kết tài liệu</span><select name="documentId" value={values.documentId} onChange={change}><option value="">Chưa liên kết tài liệu</option>{eligibleDocuments.map((doc) => <option key={doc.id} value={doc.id}>{getDocumentName(doc)}{(doc.referenceNumber || doc.reference_number) ? ` · ${doc.referenceNumber || doc.reference_number}` : ''}</option>)}</select><small>Trường này cho phép để trống theo thiết kế CSDL.</small></label>
        {values.documentId && <div className="agreement-selected-document"><span aria-hidden="true">▤</span><span><strong>{getDocumentName(documents.find((doc) => String(doc.id) === String(values.documentId)) || {})}</strong><small>Được lưu trong kho văn bản tập trung · bản final</small></span><Link to="/documents" target="_blank" rel="noreferrer">Mở kho văn bản ↗</Link></div>}
        <div className="agreement-document-shortcut"><span>Chưa có tài liệu phù hợp?</span><Link to="/documents/new" target="_blank" rel="noreferrer">Thêm bản final vào kho văn bản ↗</Link></div>
      </div></div>

      <div className="partner-form-actions"><Link className="partner-secondary-button" to={currentPartnerId ? `/partners/${currentPartnerId}` : '/agreements'}>Hủy</Link><button className="partner-primary-button" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Tạo thỏa thuận'}</button></div>
    </form>
    {editing && <div className="partner-form-card"><AgreementWorkflowPanel agreementId={id} /></div>}
  </section>;
}
