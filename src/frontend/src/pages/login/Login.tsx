import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./login.css";
import { useAppDispatch } from "../../store/hooks";
import { loginSuccess } from "../../store/authSlice";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
    };
  }
}

export default function Login() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: "", password: "", remember: false });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string>("");

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
/*
   NOTE: đây là useEffect cho phần Cloudflare
 */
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
    setError("");

    if (siteKey && !turnstileToken) {
      alert("Vui lòng hoàn thành xác minh Cloudflare trước khi đăng nhập.");
      return;
    }
    /*
      setLoading giúp tránh request quá nhiều lần
     */
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: controller.signal,
        body: JSON.stringify({
          username: form.username.trim(),
          password: form.password,
          turnstileToken,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        dispatch(loginSuccess(data?.username ?? form.username.trim()));
        navigate("/");
        return;
      }

      setError(data?.message ?? "Sai tên đăng nhập hoặc mật khẩu!");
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
      <div className="login-page-wrapper">

        <main className="login-container">
          <section className="login-visual">
            <Link className="auth-logo" to="/" aria-label="Về trang chủ">
              <img src="/images/logo-nolinre.png" alt="NoLinre" />
            </Link>
            <img src="/images/tiara_login_image.png" alt="" />
          </section>

          <section className="login-panel">
            <div className="login-form-box">
              <h1>Đăng nhập NoLinre</h1>
              <p className="login-subtitle">
                Tủ truyện của bạn đang chờ.
                <br />
                Đăng nhập để tiếp tục đọc và lưu những bộ truyện yêu thích.
              </p>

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

              <form onSubmit={onSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="username">Tên đăng nhập hoặc email</label>
                  <input
                      id="username"
                      type="text"
                      placeholder="you@example.com"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      autoComplete="username"
                  />
                </div>

                <div className="form-group">
                  <div className="label-row">
                    <label htmlFor="password">Mật khẩu</label>
                    <a href="#">Quên mật khẩu?</a>
                  </div>
                  <div className="pass">
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Nhập mật khẩu"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        autoComplete="current-password"
                    />
                    <button
                        type="button"
                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
                    </button>
                  </div>
                </div>

                <div className="remember-row">
                  <label>
                    <input
                        type="checkbox"
                        checked={form.remember}
                        onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                    />
                    Ghi nhớ tôi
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

                <button type="submit" className="btn-login" disabled={loading}>
                  {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>
              </form>

              <div className="oauth-separator">hoặc</div>

              <a className="btn-oauth" href={`${import.meta.env.VITE_BACKEND_URL}/oauth2/authorization/google`}>
                <i className="fa-brands fa-google"></i>
                Tiếp tục với Google
              </a>

              <p className="register-link">
                Chưa có tài khoản? <Link to="/register">Tạo tài khoản</Link>
              </p>
            </div>
          </section>
        </main>

      </div>
  );
}
