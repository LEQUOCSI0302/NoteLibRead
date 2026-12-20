import { configureStore } from "@reduxjs/toolkit";
import themeReducer from "./themeSlice";
import authReducer from "./authSlice";
import genreReducer from "./genreSlice";

// Kho trung tâm — mỗi ngăn (slice) giữ một nhóm state dùng chung toàn app:
// theme (dark mode), auth (user hiển thị), genres (danh sách thể loại).
// State chỉ dùng trong 1 trang (mở/đóng menu, nội dung form, từ khóa tìm kiếm)
// thì KHÔNG đưa vào đây, cứ useState tại chỗ như cũ.
export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
    genres: genreReducer,
  },
});

// Tự lưu 2 ngăn cần sống qua F5 xuống localStorage mỗi khi store thay đổi
// (đúng vai trò store.ts đã làm cho giỏ hàng ở project handmade).
store.subscribe(() => {
  const state = store.getState();
  localStorage.setItem("theme", state.theme.dark ? "dark" : "light");
  if (state.auth.user) {
    localStorage.setItem("notelib-user", JSON.stringify(state.auth.user));
  } else {
    localStorage.removeItem("notelib-user");
  }
});

// Kiểu của toàn bộ kho và của hàm dispatch, dùng cho hai hook có kiểu ở hooks.ts
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
