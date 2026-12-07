import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initialForm = { username: '', password: '', fullName: '', email: '' };
const fieldAliases = {
  username: ['username', 'userName', 'user_name'],
  password: ['password'],
  fullName: ['fullName', 'full_name'],
  email: ['email'],
};

function normalizeFieldErrors(fields) {
  if (!fields || typeof fields !== 'object') return {};
  const entries = Array.isArray(fields)
    ? fields.map((item) => [item.field || item.name, item.message || item.error])
    : Object.entries(fields);
  return entries.reduce((result, [field, value]) => {
    const message = Array.isArray(value)
      ? value.join(' ')
      : typeof value === 'string'
        ? value
        : value?.message || value?.error || '';
    if (field && message) result[field] = message;
    return result;
  }, {});
}

function errorForField(errors, field) {
  const key = Object.keys(errors).find((name) => fieldAliases[field].includes(name));
  return key ? errors[key] : '';
}

function registrationErrorMessage(error) {
  const responseData = error.response?.data;
  if (error.response?.status === 400) return responseData?.message || 'Dữ liệu đăng ký không hợp lệ.';
  if (error.response?.status === 403) return responseData?.message || 'Đăng ký tài khoản hiện đang tắt.';
  if (error.response?.status === 409) return responseData?.message || 'Tên user hoặc email đã tồn tại.';
  if (!error.response) return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối và thử lại.';
  return responseData?.message || error.message || 'Không thể đăng ký. Vui lòng thử lại.';
}

export default function RegisterPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => Object.fromEntries(
      Object.entries(current).filter(([name]) => !fieldAliases[field].includes(name)),
    ));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    const username = form.username.trim();
    const fullName = form.fullName.trim();
    const email = form.email.trim();

    setLoading(true);
    try {
      await register({ username, password: form.password, fullName, email: email || null });
      navigate('/dashboard', { replace: true });
    } catch (submitError) {
      const responseData = submitError.response?.data;
      setError(registrationErrorMessage(submitError));
      setFieldErrors(normalizeFieldErrors(responseData?.data?.fields || responseData?.fields));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      <section className="register-card" aria-labelledby="register-title">
        <header className="register-heading">
          <span>PHÒNG KH&amp;HTQT · ĐHKT ĐHĐN</span>
          <h1 id="register-title">Đăng ký tài khoản</h1>
          <p>Nhập thông tin để tạo tài khoản.</p>
        </header>
        <form className="register-form" onSubmit={handleSubmit} noValidate>
          <div className="register-form-grid register-credentials-grid">
            <label className="register-field register-field-wide">Họ và tên
              <input autoComplete="name" value={form.fullName} onChange={(event) => update('fullName', event.target.value)} placeholder="Nhập họ và tên" disabled={loading} aria-invalid={Boolean(errorForField(fieldErrors, 'fullName'))} />
              {errorForField(fieldErrors, 'fullName') && <small role="alert">{errorForField(fieldErrors, 'fullName')}</small>}
            </label>
            <label className="register-field register-field-wide">Email
              <input type="text" inputMode="email" autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="Không bắt buộc" disabled={loading} aria-invalid={Boolean(errorForField(fieldErrors, 'email'))} />
              {errorForField(fieldErrors, 'email') && <small role="alert">{errorForField(fieldErrors, 'email')}</small>}
            </label>
            <label className="register-field register-field-wide">Tên user
              <input autoComplete="username" value={form.username} onChange={(event) => update('username', event.target.value)} placeholder="Nhập tên user" disabled={loading} aria-invalid={Boolean(errorForField(fieldErrors, 'username'))} />
              {errorForField(fieldErrors, 'username') && <small role="alert">{errorForField(fieldErrors, 'username')}</small>}
            </label>
            <label className="register-field register-field-wide">Mật khẩu
              <input type="password" autoComplete="new-password" value={form.password} onChange={(event) => update('password', event.target.value)} placeholder="Nhập mật khẩu" disabled={loading} aria-invalid={Boolean(errorForField(fieldErrors, 'password'))} />
              {errorForField(fieldErrors, 'password') && <small role="alert">{errorForField(fieldErrors, 'password')}</small>}
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="register-form-actions">
            <button className="submit-button register-submit" type="submit" disabled={loading}>{loading ? 'Đang đăng ký...' : 'Đăng ký'}</button>
          </div>
        </form>
      </section>
    </main>
  );
}
