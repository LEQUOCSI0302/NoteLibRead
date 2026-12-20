import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { DisplayUser } from "../types";

// Ngăn "tài khoản": user đang đăng nhập (thông tin HIỂN THỊ ở header).
// Phiên thật vẫn là cookie của Spring Security — xem ghi chú trong README.
// store.js tự lưu ngăn này xuống localStorage mỗi khi nó thay đổi.
export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  try {
    // CSRF đang tắt ở backend nên GET /logout chạy được, giống link Đăng xuất bản cũ
    await fetch("/logout", { credentials: "include" });
  } catch {
    // backend chưa chạy thì vẫn đăng xuất phía hiển thị
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: (() => {
      try {
        return JSON.parse(localStorage.getItem("notelib-user") ?? "null") as DisplayUser | null;
      } catch {
        return null;
      }
    })(),
  },
  reducers: {
    // payload: username vừa đăng nhập thành công ở trang Login
    loginSuccess(state, action: PayloadAction<string>) {
      state.user = { username: action.payload, avatarUrl: null };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
    });
  },
});

export const { loginSuccess } = authSlice.actions;
export default authSlice.reducer;
