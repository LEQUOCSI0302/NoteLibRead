import { createContext, useContext, useState } from "react";

// Trạng thái đăng nhập phía frontend.
// LƯU Ý: đây chỉ là thông tin HIỂN THỊ (tên + avatar ở header), lưu ở localStorage.
// Phiên đăng nhập thật vẫn là cookie session của Spring Security ở backend —
// backend hiện chưa có /api/me nên frontend chưa hỏi lại được "tôi là ai" sau khi F5.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("notelib-user"));
    } catch {
      return null;
    }
  });

  const login = (username) => {
    const u = { username, avatarUrl: null };
    localStorage.setItem("notelib-user", JSON.stringify(u));
    setUser(u);
  };

  const logout = async () => {
    try {
      // CSRF đang tắt ở backend nên GET /logout chạy được, giống link Đăng xuất bản cũ
      await fetch("/logout", { credentials: "include" });
    } catch {
      // backend chưa chạy thì vẫn xoá trạng thái hiển thị ở frontend
    }
    localStorage.removeItem("notelib-user");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
