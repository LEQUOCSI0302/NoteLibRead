import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./register.css";
import { useAppDispatch } from "../../store/hooks";
import { loginSuccess } from "../../store/authSlice";

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}
/*
  NOTE: keyof RegisterForm là username,email, password, confirmPassword
  string là giá trị người dùng nhập
  partial đưa dữ liệu bắt buộc sang tùy chon email -> email?
  - Tùy chọn ở đây là không cần lỗi cho tất cả các trường, chỉ cần có lỗi ở một số trường là được.
 */
type FormErrors = Partial<Record<keyof RegisterForm, string>>;

function validate(form: RegisterForm) {
  const errors: FormErrors = {};
  if (!form.username.trim()) errors.username = "Tên đăng nhập không được để trống";
  else if (form.username.trim().length < 3 || form.username.trim().length > 50)
    errors.username = "Tên đăng nhập phải từ 3 đến 50 ký tự";

  if (!form.email.trim()) errors.email = "Email không được để trống";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = "Email không hợp lệ";

  if (!form.password) errors.password = "Mật khẩu không được để trống";
  else if (form.password.length < 6) errors.password = "Mật khẩu phải có ít nhất 6 ký tự";

  if (!form.confirmPassword) errors.confirmPassword = "Vui lòng nhập lại mật khẩu";
  else if (form.password !== form.confirmPassword)
    errors.confirmPassword = "Mật khẩu nhập lại không khớp";

  return errors;
}

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
    };
  }
}

export default function Register() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string>("");

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

  const set = (field: keyof RegisterForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [field]: e.target.value });

  useEffect(() => {
    if (!siteKey || !turnstileRef.current) return;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: siteKey,
        callback: (token: string) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = renderWidget;
    document.head.appendChild(script);
  }, [siteKey]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clientErrors = validate(form);
    setErrors(clientErrors);
    setServerError("");
    /*
    Lỗi bên client side, chặn lại để không chạy xuống server
     */
    if (Object.keys(clientErrors).length > 0) return;

    if (!agreed) {
      alert("Bạn cần đồng ý với điều khoản sử dụng để đăng ký.");
      return;
    }

    if (siteKey && !turnstileToken) {
      alert("Vui lòng hoàn thành xác minh Cloudflare trước khi đăng ký.");
      return;
    }
    /*
      setLoading giúp tránh request quá nhiều lần
     */
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      /*
      NOTE: signal giúp người dùng nếu register vẫn mãi trạng thái pending thì sẽ
        báo lỗi để người dùng có thẻ thao tác hủy
       */
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
          confirmPassword: form.confirmPassword,
          turnstileToken, // chặn bot ảo mà tương lại tao sẽ dùng m
        }),
      });
      /*
        NOTE: res.json đọc chuỗi json và trả về object
        - Nếu không đọc được res.json thì sẽ catch về null
       */
      const data = await res.json().catch(() => null);

      if (res.ok) {
        dispatch(loginSuccess(form.username.trim()));
        navigate("/");
        return;
      }

      if (data && typeof data === "object") {
        setErrors(data);
      } else {
        alert("Đăng ký không thành công. Vui lòng thử lại.");
      }

      if (window.turnstile && widgetIdRef.current) {
        window.turnstile.reset(widgetIdRef.current);
        setTurnstileToken("");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        alert("Máy chủ không phản hồi, vui lòng thử lại sau.");
      } else {
        alert("Không kết nối được tới server. Backend (cổng 8080) đang chạy chưa?");
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
      <div className="register-page-wrapper">

        <main className="register-container">
          <section className="register-visual">
            <Link className="auth-logo" to="/" aria-label="Về trang chủ">
              <img src="/images/logo-nolinre.png" alt="NoLinre" />
            </Link>
            <img src="/images/image-register.png" alt="" />
          </section>

          <section className="register-panel">
            <div className="register-form-box">
              <h1>Tạo tài khoản NoLinre</h1>
              <p className="register-subtitle">
                Mở tủ truyện của riêng bạn.
                <br />
                Lưu truyện, gắn đường link và theo dõi hành trình đọc của mình.
              </p>

              {serverError && (
                  <div className="alert alert-danger">
                    <i className="fa-solid fa-circle-exclamation"></i> {serverError}
                  </div>
              )}

              <form onSubmit={onSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="username">Tên đăng nhập</label>
                  <input
                      id="username"
                      type="text"
                      placeholder="Nhập tên đăng nhập"
                      value={form.username}
                      onChange={set("username")}
                      autoComplete="username"
                  />
                  {errors.username && <span className="field-error">{errors.username}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={set("email")}
                      autoComplete="email"
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="password">Mật khẩu</label>
                  <div className="pass">
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Nhập mật khẩu"
                        value={form.password}
                        onChange={set("password")}
                        autoComplete="new-password"
                    />
                    <button
                        type="button"
                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                    </button>
                  </div>
                  {errors.password && <span className="field-error">{errors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
                  <div className="pass">
                    <input
                        id="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        placeholder="Nhập lại mật khẩu"
                        value={form.confirmPassword}
                        onChange={set("confirmPassword")}
                        autoComplete="new-password"
                    />
                    <button
                        type="button"
                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                    </button>
                  </div>
                  {errors.confirmPassword && (
                      <span className="field-error">{errors.confirmPassword}</span>
                  )}
                </div>

                <div className="terms-row">
                  <label>
                    <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                    />
                    <span>
                    Tôi đồng ý với <a href="#">điều khoản sử dụng</a>
                  </span>
                  </label>
                </div>

                {siteKey ? (
                    <div className="turnstile-box" ref={turnstileRef}></div>
                ) : (
                    <div className="turnstile-box turnstile-missing">
                      <span className="turnstile-spinner"></span>
                      <span>Xác minh Cloudflare chưa được cấu hình</span>
                      <strong>Cloudflare</strong>
                    </div>
                )}

                <button type="submit" className="btn-register" disabled={loading}>
                  {loading ? "Đang đăng ký..." : "Đăng ký"}
                </button>
              </form>

              <div className="oauth-separator">hoặc</div>

              <a className="btn-oauth" href={`${import.meta.env.VITE_BACKEND_URL}/oauth2/authorization/google`}>
                <i className="fa-brands fa-google"></i>
                Tiếp tục với Google
              </a>

              <p className="login-link">
                Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
              </p>
            </div>
          </section>
        </main>

      </div>
  );
}
