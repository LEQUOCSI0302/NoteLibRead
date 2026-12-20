import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { FALLBACK_GENRES } from "../data/sampleData";
import type { Genre } from "../types";

// Ngăn "thể loại": danh sách này dùng ở CẢ menu header LẪN trang chủ (chips thể loại)
// -> từ khi có Redux, 2 nơi dùng chung 1 danh sách trong store, chỉ fetch 1 lần duy nhất.
// Trước đây Header tự fetch riêng, trang chủ dùng bản cứng riêng — dễ lệch nhau.
export const fetchGenres = createAsyncThunk("genres/fetchGenres", async () => {
  const res = await fetch("/api/genres");
  if (!res.ok) throw new Error("API lỗi");
  const data = (await res.json()) as Genre[];
  if (!Array.isArray(data) || data.length === 0) throw new Error("Danh sách rỗng");
  return data;
});

const genreSlice = createSlice({
  name: "genres",
  initialState: {
    items: FALLBACK_GENRES, // hiện ngay danh sách dự phòng trong lúc chờ API
    status: "idle" as "idle" | "loading" | "succeeded" | "failed",
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGenres.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchGenres.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchGenres.rejected, (state) => {
        state.status = "failed"; // giữ nguyên items dự phòng, giao diện không sập
      });
  },
});

export default genreSlice.reducer;
