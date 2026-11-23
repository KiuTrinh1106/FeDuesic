import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FormField from '../components/common/FormField';
import partnersApi from '../features/partners/partnersApi';
import usersApi from '../features/admin/usersApi';
import { validatePartner } from '../features/partners/validators';
import countryName from '../utils/countryName';

const useMocks = process.env.REACT_APP_USE_MOCKS !== 'false';
const demoUsers = [{ id: 2, fullName: 'Nguyễn Minh Anh' }, { id: 3, fullName: 'Trần Quốc Bảo' }, { id: 4, fullName: 'Lê Thu Hà' }];
const empty = { name: '', type: '', country: '', address: '', website: '', contactPerson: '', contactEmail: '', cooperationArea: '', status: 'ACTIVE', inChargeUserId: '' };
const types = [['UNIVERSITY', 'Trường đại học'], ['ENTERPRISE', 'Doanh nghiệp'], ['ORGANIZATION', 'Tổ chức'], ['GOVERNMENT', 'Cơ quan chính phủ']];
const statuses = [['ACTIVE', 'Đang hợp tác'], ['PAUSED', 'Tạm dừng'], ['ENDED', 'Đã kết thúc']];
const toForm = (item) => { const rawCountry = item.country || item.countryName || item.country_name || item.countryCode || item.country_code; return { name: item.name || item.partnerName || item.partner_name || '', type: item.type || item.partnerType || item.partner_type || '', country: rawCountry ? countryName(rawCountry) : '', address: item.address || '', website: item.website || '', contactPerson: item.contactPerson || item.contact_person || '', contactEmail: item.contactEmail || item.contact_email || '', cooperationArea: item.cooperationArea || item.cooperation_area || '', status: item.status || 'ACTIVE', inChargeUserId: item.inChargeUserId || item.in_charge_user_id || '' }; };
const errorMessage = (error) => error?.response?.data?.message || error?.response?.data?.detail || error?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.';

export default function PartnerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (useMocks) { setUsers(demoUsers); return; }
    // BE API: GET /admin/users?active=true để điền danh sách chuyên viên phụ trách.
    usersApi.list({ active: true }).then((result) => setUsers(Array.isArray(result) ? result : result?.items || result?.content || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!editing) return undefined;
    let active = true;
    partnersApi.get(id).then((item) => { if (active) setValues(toForm(item)); })
      .catch((error) => { if (active) setFormError(errorMessage(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id]);

  const change = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setFormError('');
  };

  async function submit(event) {
    event.preventDefault();
    const validation = validatePartner(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setSaving(true);
    setFormError('');
    const payload = { partnerName: values.name.trim(), partnerType: values.type || null, country: countryName(values.country.trim()), address: values.address.trim() || null, website: values.website.trim() || null, contactPerson: values.contactPerson.trim() || null, contactEmail: values.contactEmail.trim() || null, cooperationArea: values.cooperationArea.trim() || null, status: values.status, inChargeUserId: values.inChargeUserId || null };
    try {
      if (editing) await partnersApi.update(id, payload); else await partnersApi.create(payload);
      navigate('/partners', { state: { partnerSaved: true } });
    } catch (error) {
      const message = errorMessage(error);
      if (error?.response?.status === 409 || /duplicate|unique|trùng|đã tồn tại/i.test(message)) {
        setErrors((current) => ({ ...current, name: 'Tên đối tác đã tồn tại. Vui lòng chọn tên khác.' }));
      } else setFormError(message);
    } finally { setSaving(false); }
  }

  if (loading) return <section className="partner-form-page"><div className="partner-loading">Đang tải hồ sơ…</div></section>;

  return <section className="partner-form-page">
    <Link className="partner-back-link" to="/partners">← Danh sách đối tác</Link>
    <div className="partner-form-heading"><div><h1>{editing ? 'Cập nhật đối tác' : 'Thêm đối tác mới'}</h1></div></div>
    {formError && <div className="partner-alert" role="alert">{formError}</div>}
    <form className="partner-form-card" onSubmit={submit} noValidate>
      <div className="partner-form-section"><h2>Thông tin chung</h2><p>Thông tin nhận diện và phân loại đối tác.</p><div className="partner-form-grid">
        <FormField label="Tên đối tác *" name="name" value={values.name} onChange={change} error={errors.name} placeholder="Nhập tên đối tác" />
        <label className="partner-form-field"><span>Loại đối tác</span><select name="type" value={values.type} onChange={change}><option value="">Chọn loại đối tác</option>{types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <FormField label="Quốc gia *" name="country" value={values.country} onChange={change} error={errors.country} placeholder="Nhập tên quốc gia, ví dụ: Nhật Bản" maxLength={100} />
        <label className="partner-form-field"><span>Trạng thái quan hệ</span><select name="status" value={values.status} onChange={change}>{statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="partner-form-field partner-form-span"><span>Địa chỉ</span><textarea name="address" value={values.address} onChange={change} rows={3} placeholder="Địa chỉ đối tác" /></label>
        <FormField label="Website" name="website" value={values.website} onChange={change} error={errors.website} placeholder="https://example.edu" />
      </div></div>
      <div className="partner-form-section"><h2>Thông tin liên hệ</h2><p>Đầu mối liên hệ tại đơn vị đối tác.</p><div className="partner-form-grid">
        <FormField label="Người liên hệ" name="contactPerson" value={values.contactPerson} onChange={change} placeholder="Họ và tên" />
        <FormField label="Email liên hệ" name="contactEmail" value={values.contactEmail} onChange={change} error={errors.contactEmail} placeholder="name@example.com" />
        <label className="partner-form-field partner-form-span"><span>Lĩnh vực hợp tác</span><textarea name="cooperationArea" value={values.cooperationArea} onChange={change} rows={3} placeholder="Ví dụ: trao đổi sinh viên, nghiên cứu chung…" /></label>
        <label className="partner-form-field"><span>Chuyên viên phụ trách</span><select name="inChargeUserId" value={values.inChargeUserId} onChange={change}><option value="">Chưa phân công</option>{users.map((user) => <option key={user.id} value={user.id}>{user.fullName || user.full_name || user.username}</option>)}</select></label>
      </div></div>
      <div className="partner-form-actions"><Link className="partner-secondary-button" to="/partners">Hủy</Link><button className="partner-primary-button" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Tạo hồ sơ'}</button></div>
    </form>
  </section>;
}
