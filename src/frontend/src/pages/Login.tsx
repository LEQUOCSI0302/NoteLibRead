import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import usePageCss from "../hooks/usePageCss";
import { useAppDispatch } from "../store/hooks";
import { loginSuccess } from "../store/authSlice";

// Chuyển từ templates/auth/login.html — form vẫn gửi về ĐÚNG endpoint của Spring Security:
// POST /login (qua proxy trong vite.config.js), username/password/remember-me giữ nguyên tên.
// Spring trả lời bằng redirect: thành công -> "/", sai -> "/login?error",
// nên đọc URL cuối cùng của response là biết kết quả mà không cần sửa backend.
export default function Login() {
  usePageCss("/styles/login.css");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: "", password: "", remember: false });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body = new URLSearchParams();
      body.set("username", form.username);
      body.set("password", form.password);
      if (form.remember) body.set("remember-me", "on");

      const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        credentials: "include",
      });

      if (res.url.includes("error")) {
        setError("Sai tên đăng nhập hoặc mật khẩu!");
      } else {
        dispatch(loginSuccess(form.username));
        navigate("/");
      }
    } catch {
      setError("Không kết nối được tới server. Backend (cổng 8080) đang chạy chưa?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <Header />

      <div className="login-container">
        <div className="login-card">
          <div className="login-left">
            <h2>Đăng nhập bằng tên tài khoản</h2>

            {location.state?.registered && (
              <div className="alert alert-success">
                <i className="fa-solid fa-circle-check"></i> Đăng ký thành công, mời bạn đăng nhập!
              </div>
            )}
            {error && (
              <div className="alert alert-danger">
                <i className="fa-solid fa-circle-exclamation"></i> {error}
              </div>
            )}

            <form onSubmit={onSubmit}>
              <div className="form-group">
                <label htmlFor="username">Tên đăng nhập hoặc email</label>
                <input
                  id="username" type="text" name="username" required
                  placeholder="Nhập tên đăng nhập hoặc email"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Mật khẩu</label>
                <input
                  id="password" type="password" name="password" required
                  placeholder="Nhập mật khẩu"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <div className="remember-row">
                <label>
                  <input
                    type="checkbox" name="remember-me"
                    checked={form.remember}
                    onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                  />{" "}
                  Ghi nhớ tôi
                </label>
                <a href="#">Giúp với, tôi không thể đăng nhập</a>
              </div>

              <button type="submit" className="btn-login" disabled={loading}>
                {loading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
            </form>

            <div className="oauth-separator">Hoặc đăng nhập bằng</div>
            {/* Backend hiện chưa có spring-boot-starter-oauth2-client nên nút này
                bên bản Thymeleaf cũng chưa chạy thật — giữ nguyên hành vi cũ. */}
            <a href="/oauth2/authorization/google" style={{ textDecoration: "none" }}>
              <button type="button" className="btn-oauth">
                <i className="fa-solid fa-envelope" style={{ color: "rgb(255, 255, 255)" }}></i>
                Đăng nhập với Gmail
              </button>
            </a>

            <p className="register-link">
              Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
            </p>
          </div>

          <div className="image-login-anime">
            <img src="/images/tiara_login_image.png" alt="Tiara" />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
