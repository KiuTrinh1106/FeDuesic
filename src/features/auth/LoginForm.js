import { useState } from "react";
import { Link } from 'react-router-dom';
import "../../App.css";

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15.8 15.8 0 01-3.1 3.8M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a9.8 9.8 0 004.1-.9" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function LoginForm({ onSubmit }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Vui lòng nhập tên đăng nhập và mật khẩu.");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(username.trim(), password);
    } catch (submitError) {
      setError(submitError.message || "Không thể đăng nhập. Vui lòng thử lại.");
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <aside className="login-brand-panel">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <img
              src={require("../../assets/Logo ĐHKT -ĐHĐN.png")}
              alt="Logo ĐH Kinh tế - ĐHĐN"
              style={{ width: "70px", height: "70px", objectFit: "contain" }}
            />
          </div>
          <div>
            <span className="brand-name">
              PHÒNG KHOA HỌC &amp; HỢP TÁC QUỐC TẾ
            </span>
            <span className="brand-school">Trường Đại học Kinh tế · ĐHĐN</span>
          </div>
        </div>

        <div className="brand-copy">
          <h1>Hệ thống quản lý đối tác và dự án quốc tế</h1>
          <p>
            Số hóa nghiệp vụ, tập trung dữ liệu và minh bạch quy trình hợp tác
            quốc tế của Phòng Khoa học &amp; Hợp tác quốc tế.
          </p>
        </div>

        <div className="brand-footer">
          <span className="status-dot" />
          <span>Không gian làm việc dành cho cán bộ và chuyên viên</span>
        </div>
      </aside>

      <section className="login-content" aria-label="Đăng nhập">
        <div className="login-card-wrap">
          <div className="mobile-brand">
            <div className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <path d="M5 11.5 16 5l11 6.5v2.2L16 20 5 13.7v-2.2Z" />
                <path d="M8 15.5v6.2c4.8 3.6 11.2 3.6 16 0v-6.2M27 13v8" />
              </svg>
            </div>
            <span>PHÒNG KH&amp;HTQT · ĐHKT ĐHĐN</span>
          </div>

          <div className="login-card">
            <div className="card-heading">
              <h2>Đăng nhập hệ thống</h2>
              <p>Sử dụng tài khoản được Phòng KH&amp;HTQT cấp</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="username">Tên đăng nhập</label>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Nhập tên đăng nhập"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="form-field">
                <label htmlFor="password">Mật khẩu</label>
                <div className="password-wrap">
                  <input
                    id="password"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={loading}
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowPass((value) => !value)}
                    aria-label={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    aria-pressed={showPass}
                  >
                    <EyeIcon hidden={showPass} />
                  </button>
                </div>
              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <div className="form-options">
                <button
                  className="forgot-button"
                  type="button"
                  onClick={() =>
                    setError(
                      "Vui lòng liên hệ quản trị viên để được hỗ trợ đặt lại mật khẩu.",
                    )
                  }
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button
                className="submit-button"
                type="submit"
                disabled={loading}
              >
                {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <div className="login-register-link">
              <span>Chưa có tài khoản?</span>
              <Link className="login-register-button" to="/register">
                Đăng ký tài khoản <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="login-card-note">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <rect x="4" y="8.5" width="12" height="9" rx="2" />
                <path d="M6.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5M10 12v2" />
              </svg>
              <span>Thông tin đăng nhập được bảo mật</span>
            </div>
          </div>
          <p className="demo-accounts">
            Tài khoản thử: <strong>admin / admin123</strong> ·{" "}
            <strong>chuyenvien / cv123</strong>
          </p>
          <p className="copyright">
            © 2026 Trường Đại học Kinh tế · Đại học Đà Nẵng
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginForm;
