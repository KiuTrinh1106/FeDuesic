import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/common/ConfirmDialog';
import FormField from '../components/common/FormField';
import documentsApi from '../features/documents/documentsApi';
import { validateDocument } from '../features/documents/validators';

const empty = { docType: '', referenceNumber: '', documentDate: '', signerName: '', contentSummary: '', fileName: '', fileUrl: '', status: 'ACTIVE' };
const typeOptions = [['OUTGOING_DOC', 'Công văn đi'], ['MOU', 'MOU'], ['MOA', 'MOA'], ['AGREEMENT', 'Thỏa thuận'], ['MEETING_MINUTE', 'Biên bản họp'], ['PROJECT_DELIVERABLE', 'Sản phẩm dự án']];
const getErrorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const normalize = (item) => ({ docType: item.docType || item.doc_type || '', referenceNumber: item.referenceNumber || item.reference_number || '', documentDate: item.documentDate || item.document_date || '', signerName: item.signerName || item.signer_name || '', contentSummary: item.contentSummary || item.content_summary || '', fileName: item.fileName || item.file_name || '', fileUrl: item.fileUrl || item.file_url || '', status: item.status || 'ACTIVE' });

export default function DocumentFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [values, setValues] = useState(empty);
  const [original, setOriginal] = useState(empty);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [replaceConfirm, setReplaceConfirm] = useState(false);
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(20);
  const [allowedTypes, setAllowedTypes] = useState(null);
  const [configNotice, setConfigNotice] = useState('');

  useEffect(() => {
    let active = true;
    documentsApi.getConfig().then((config) => {
      if (!active || !config) return;
      setMaxFileSizeMb(Number(config.maxFileSizeMb || config.max_file_size_mb) || 20);
      setAllowedTypes(config.allowedFileTypes || config.allowed_file_types || null);
    }).catch(() => { if (active) setConfigNotice('Chưa đọc được cấu hình dung lượng từ API; đang áp dụng giới hạn mặc định 20 MB.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!editing) return undefined;
    let active = true;
    documentsApi.get(id).then((item) => { if (active) { const data = normalize(item); setValues(data); setOriginal(data); } })
      .catch((error) => { if (active) setFormError(getErrorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id]);

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  }

  function chooseFile(event) {
    const file = event.target.files?.[0] || null;
    setUploadedFile(file);
    if (file) setValues((current) => ({ ...current, fileName: file.name }));
    setErrors((current) => ({ ...current, uploadedFile: '', fileName: '' }));
    setFormError('');
  }

  async function save() {
    setSaving(true);
    setFormError('');
    const payload = { ...values, referenceNumber: values.referenceNumber.trim() || null, fileName: uploadedFile?.name || values.fileName.trim(), uploadedFile };
    try {
      if (editing) await documentsApi.update(id, payload); else await documentsApi.create(payload);
      navigate('/documents', { state: { documentSaved: true } });
    } catch (error) {
      const message = getErrorMessage(error);
      if (error?.response?.status === 409 || /duplicate|unique|trùng|đã tồn tại/i.test(message)) setErrors((current) => ({ ...current, referenceNumber: 'Số hiệu này đã được sử dụng. Vui lòng nhập số hiệu khác.' }));
      else setFormError(`Không thể lưu tài liệu: ${message}`);
    } finally { setSaving(false); setReplaceConfirm(false); }
  }

  async function submit(event) {
    event.preventDefault();
    const validation = validateDocument(values, uploadedFile, maxFileSizeMb);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    const replacingFile = editing && (uploadedFile || values.fileName !== original.fileName || values.fileUrl !== original.fileUrl);
    if (replacingFile) { setReplaceConfirm(true); return; }
    await save();
  }

  if (loading) return <section className="partner-form-page"><div className="partner-loading">Đang tải tài liệu…</div></section>;
  const accept = Array.isArray(allowedTypes) ? allowedTypes.join(',') : typeof allowedTypes === 'string' ? allowedTypes : undefined;

  return <section className="partner-form-page document-form-page">
    <Link className="partner-back-link" to="/documents">← Kho văn bản</Link>
    <div className="partner-form-heading"><div><p className="partners-eyebrow">KHO VĂN BẢN TẬP TRUNG</p><h1>{editing ? 'Cập nhật tài liệu' : 'Thêm tài liệu final'}</h1><p className="partners-subtitle">Lưu một bản final dùng chung; tài liệu MOU/MOA có thể liên kết với hồ sơ thỏa thuận.</p></div></div>
    {configNotice && <div className="document-config-note" role="status">{configNotice}</div>}
    {formError && <div className="partner-alert" role="alert">{formError}</div>}
    <form className="partner-form-card" onSubmit={submit} noValidate>
      <div className="partner-form-section"><h2>Tệp tài liệu</h2><p>Tên tệp và URL hoặc tệp tải lên là bắt buộc. Chỉ lưu bản final.</p><div className="partner-form-grid">
        <FormField label="Tên file *" name="fileName" value={values.fileName} onChange={change} error={errors.fileName} placeholder="Ví dụ: MOU_doi_tac_2025.pdf" />
        <label className="partner-form-field"><span>Tải tệp lên {editing && '(thay thế tệp hiện tại)'}</span><input type="file" onChange={chooseFile} accept={accept} aria-invalid={Boolean(errors.uploadedFile)} />{uploadedFile && <small>Đã chọn: {uploadedFile.name} · {(uploadedFile.size / 1048576).toFixed(2)} MB</small>}{errors.uploadedFile && <small role="alert">{errors.uploadedFile}</small>}</label>
        <FormField label="URL / đường dẫn tệp *" name="fileUrl" value={values.fileUrl} onChange={change} error={errors.fileUrl} placeholder="https://… hoặc đường dẫn lưu trữ" />
        <label className="partner-form-field"><span>Dung lượng tệp</span><input value={uploadedFile ? `${(uploadedFile.size / 1048576).toFixed(2)} MB` : values.fileUrl === original.fileUrl && editing ? 'Theo tệp hiện tại' : 'Sẽ do hệ thống lưu trữ cung cấp'} readOnly /></label>
      </div><div className="document-file-guidance">Giới hạn dung lượng hiện tại: <strong>{maxFileSizeMb} MB</strong>. {allowedTypes ? `Định dạng được phép: ${Array.isArray(allowedTypes) ? allowedTypes.join(', ') : allowedTypes}.` : 'Định dạng được phép sẽ do backend xác định; lỗi từ API sẽ hiển thị tại đây.'}</div></div>

      <div className="partner-form-section"><h2>Thông tin tài liệu</h2><p>Các trường bên dưới không bắt buộc.</p><div className="partner-form-grid">
        <label className="partner-form-field"><span>Loại tài liệu</span><select name="docType" value={values.docType} onChange={change}><option value="">Chọn loại tài liệu</option>{typeOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <FormField label="Số hiệu" name="referenceNumber" value={values.referenceNumber} onChange={change} error={errors.referenceNumber} placeholder="Ví dụ: DUE-HTQT-2025-001" />
        <FormField label="Ngày tài liệu" name="documentDate" type="date" value={values.documentDate} onChange={change} />
        <FormField label="Người ký" name="signerName" value={values.signerName} onChange={change} placeholder="Họ tên người ký" />
        <label className="partner-form-field"><span>Trạng thái</span><select name="status" value={values.status} onChange={change}><option value="ACTIVE">Đang sử dụng</option><option value="ARCHIVED">Đã lưu trữ</option></select></label>
        <label className="partner-form-field partner-form-span"><span>Tóm tắt nội dung</span><textarea name="contentSummary" value={values.contentSummary} onChange={change} rows={4} placeholder="Mô tả ngắn nội dung tài liệu" /></label>
      </div></div>
      <div className="partner-form-actions"><Link className="partner-secondary-button" to="/documents">Hủy</Link><button className="partner-primary-button" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Thêm vào kho'}</button></div>
    </form>
    <ConfirmDialog open={replaceConfirm} title="Xác nhận thay thế tệp final?" onCancel={() => setReplaceConfirm(false)} onConfirm={save}>Bạn đang thay đổi tệp của tài liệu <strong>{original.fileName}</strong>. Xác nhận tiếp tục thay thế bản final hiện tại?</ConfirmDialog>
  </section>;
}
