import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import usePageCss from "../hooks/usePageCss";

// Chuyển từ templates/auth/register.html — vẫn POST về endpoint cũ /register của backend.
// Validate phía client chép đúng luật của RegisterRequest (DTO) + AuthController:
// username 3-50 ký tự, email đúng định dạng, mật khẩu >= 6, nhập lại phải khớp.
// Nếu backend vẫn trả lỗi (trùng username/email, ...) thì nó trả lại nguyên trang HTML —
// hàm parseServerErrors bóc các span.field-error trong HTML đó ra để hiện lại từng ô.
interface RegisterForm { username: string; email: string; password: string; confirmPassword: string; }
type FormErrors = Partial<Record<keyof RegisterForm, string>>;

function validate(form: RegisterForm) {
  const errors: FormErrors = {};
  if (!form.username.trim()) errors.username = "Tên đăng nhập không được để trống";
  else if (form.username.trim().length < 3 || form.username.trim().length > 50)
    errors.username = "Tên đăng nhập phải từ 3 đến 50 ký tự";

  if (!form.email.trim()) errors.email = "Email không được để trống";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Email không hợp lệ";

  if (!form.password) errors.password = "Mật khẩu không được để trống";
  else if (form.password.length < 6) errors.password = "Mật khẩu phải có ít nhất 6 ký tự";

  if (!form.confirmPassword) errors.confirmPassword = "Vui lòng nhập lại mật khẩu";
  else if (form.password !== form.confirmPassword)
    errors.confirmPassword = "Mật khẩu nhập lại không khớp";

  return errors;
}

function parseServerErrors(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const errors: Record<string, string> = {};
  doc.querySelectorAll(".form-group").forEach((group) => {
    const input = group.querySelector("input[id]");
    const span = group.querySelector(".field-error");
    if (input && span && span.textContent.trim()) errors[input.id] = span.textContent!.trim();
  });
  return errors;
}

export default function Register() {
  usePageCss("/styles/register.css");
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field: keyof RegisterForm) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clientErrors = validate(form);
    setErrors(clientErrors);
    setServerError("");
    if (Object.keys(clientErrors).length > 0) return;

    setLoading(true);
    try {
      const body = new URLSearchParams();
      body.set("username", form.username.trim());
      body.set("email", form.email.trim());
      body.set("password", form.password);
      body.set("confirmPassword", form.confirmPassword);

      const res = await fetch("/register", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        credentials: "include",
      });

      // Thành công -> backend redirect sang /login
      if (res.url.includes("/login")) {
        navigate("/login", { state: { registered: true } });
        return;
      }
      // Thất bại -> backend trả lại trang đăng ký kèm lỗi từng ô
      const html = await res.text();
      const parsed = parseServerErrors(html);
      if (Object.keys(parsed).length > 0) setErrors(parsed);
      else setServerError("Đăng ký không thành công. Tên đăng nhập hoặc email có thể đã được sử dụng.");
    } catch {
      setServerError("Không kết nối được tới server. Backend (cổng 8080) đang chạy chưa?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-wrapper">
      <Header />

      <div className="register-container">
        <div className="register-card">
          <div className="register-left">
            <h2>Đăng ký tài khoản</h2>

            {serverError && (
              <div className="alert alert-danger">
                <i className="fa-solid fa-circle-exclamation"></i> {serverError}
              </div>
            )}

            <form onSubmit={onSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="username">Tên đăng ký hoặc email</label>
                <input id="username" type="text" placeholder="Nhập tên đăng ký hoặc email"
                  value={form.username} onChange={set("username")} />
                {errors.username && <span className="field-error">{errors.username}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" placeholder="Nhập email"
                  value={form.email} onChange={set("email")} />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="password">Mật khẩu</label>
                <input id="password" type="password" placeholder="Nhập mật khẩu"
                  value={form.password} onChange={set("password")} />
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
                <input id="confirmPassword" type="password" placeholder="Nhập lại mật khẩu"
                  value={form.confirmPassword} onChange={set("confirmPassword")} />
                {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
              </div>

              <div className="terms-row">
                <label>
                  <input type="checkbox" required />
                  Tôi đồng ý với <a href="#">điều khoản sử dụng</a>
                </label>
              </div>

              <button type="submit" className="btn-register" disabled={loading}>
                {loading ? "Đang đăng ký..." : "Đăng ký"}
              </button>
            </form>

            <p className="register-link">
              Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
            </p>
          </div>

          <div className="image-register-anime">
            <img src="/images/image-register.png" alt="NukuYana" />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
