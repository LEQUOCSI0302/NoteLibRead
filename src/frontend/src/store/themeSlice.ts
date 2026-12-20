import { createSlice } from "@reduxjs/toolkit";

// Ngăn "giao diện": dark mode là state dùng chung toàn app (header của mọi trang đều cần)
// nên nó vào Redux — thay cho cách header.js cũ tự toggle class + localStorage rời rạc.
// Slice chỉ giữ TRẠNG THÁI; việc gán class dark-mode vào body và lưu localStorage
// do Header và store.js đảm nhiệm.
const themeSlice = createSlice({
  name: "theme",
  initialState: {
    dark: localStorage.getItem("theme") === "dark",
  },
  reducers: {
    toggleTheme(state) {
      state.dark = !state.dark;
    },
  },
});

export const { toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
