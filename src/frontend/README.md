# NoteLibRead — bản React (frontend mới)

Frontend React (Vite) thay cho các trang Thymeleaf của project NoteLibs.
**Backend Spring Boot giữ nguyên 100%, không sửa một dòng nào** — frontend chạy riêng ở cổng 5173,
backend chạy ở cổng 8080 như cũ.

## Cách chạy

1. Chạy backend NoteLibs như bình thường (IntelliJ → Run, cổng 8080).
2. Mở terminal trong thư mục này:

```bash
npm install
npm run dev
```

3. Mở http://localhost:5173

Đặt thư mục này vào trong project với tên `frontend/` (cạnh `pom.xml`) là đúng cấu trúc lâu dài.

## Đã chuyển những gì

| Bản Thymeleaf | Bản React |
|---|---|
| `templates/layout/header.html` + `static/js/header.js` | `src/components/Header.jsx` |
| `templates/layout/footer.html` | `src/components/Footer.jsx` |
| `templates/home.html` (thân trang đang trống) | `src/pages/Home.jsx` — dựng theo mockup đã duyệt |
| `templates/auth/login.html` | `src/pages/Login.jsx` |
| `templates/auth/register.html` | `src/pages/Register.jsx` |
| `static/css/header.css` / `login.css` / `register.css` | `public/styles/` — dùng đúng bản đã rework màu (lớp biến vai trò) |
| `static/images/*` | `public/images/` |

Các route của `HomeController` (`/top-works`, `/top-authors`, `/discussions`, `/contribute`)
bản Thymeleaf còn chưa có template — bản React đã có route + trang giữ chỗ tương ứng.

## Cách nối với backend (không cần sửa backend)

`vite.config.js` đã cấu hình proxy: `/api`, `/login`, `/register`, `/logout`, `/oauth2` →
`http://localhost:8080`. Nhờ vậy trình duyệt coi frontend và backend là cùng nguồn,
cookie session của Spring Security giữ được.

- **Thể loại ở header**: `fetch` thật từ `GET /api/genres`. Backend chưa chạy thì tự rơi về
  danh sách dự phòng trong `src/data/sampleData.js`.
- **Đăng nhập**: form `POST /login` đúng endpoint của Spring Security. Spring trả lời bằng
  redirect (`/` = thành công, `/login?error` = sai) nên frontend đọc URL cuối của response là biết kết quả.
- **Đăng ký**: validate phía client chép đúng luật của `RegisterRequest` + `AuthController`.
  Nếu backend trả lỗi (trùng tên/email), nó trả lại nguyên trang HTML — `Register.jsx`
  bóc các `span.field-error` trong HTML đó để hiện lỗi đúng từng ô.
- **Dark mode / menu user / menu ngôn ngữ**: chuyển từ `header.js` sang state React,
  vẫn dùng `localStorage 'theme'` và class `dark-mode` trên `body` như cũ.
- **CSS theo trang**: `login.css` và `register.css` được nạp khi vào trang, gỡ khi rời trang
  (hook `src/hooks/usePageCss.js`) — vì 2 file này cùng định nghĩa `.form-group`, `body`...
  giống cách bản Thymeleaf mỗi trang nạp CSS riêng.

## Thư viện đã cài

```bash
npm install react-router-dom              # Router (đã có từ bản đầu)
npm install @reduxjs/toolkit react-redux  # Redux (bản này)
```

## Redux — state nào vào kho, state nào không

Store nằm ở `src/store/`: `store.js` là kho trung tâm, `hooks.js` chứa 2 hook dùng chung,
mỗi `*Slice.js` là một ngăn. `main.jsx` bọc `<Provider store={store}>` quanh app.
`store.js` tự lưu các ngăn cần sống qua F5 xuống localStorage.

| Ngăn | Giữ gì | Vì sao vào Redux |
|---|---|---|
| `themeSlice` | `dark` (bật/tắt dark mode) | Header của mọi trang đều cần, và phải đồng bộ với `localStorage 'theme'` |
| `authSlice` | `user` đang đăng nhập (hiển thị) + thunk `logoutUser` | Header, trang Login cùng đọc/ghi |
| `genreSlice` | Danh sách thể loại + thunk `fetchGenres` gọi `/api/genres` | Menu header và chips thể loại ở trang chủ dùng CHUNG một danh sách, chỉ fetch 1 lần |

State chỉ dùng trong 1 component thì **không** vào Redux, vẫn `useState` tại chỗ:
mở/đóng menu user & ngôn ngữ, nội dung form đăng nhập/đăng ký, từ khóa ô tìm kiếm.

Router: `react-router-dom` — `BrowserRouter` + `Routes` trong `src/App.jsx`,
`NavLink`/`Link`/`useNavigate`/`useParams`/`useSearchParams` ở các component.

## Giới hạn hiện tại (trung thực)

- **Tên user ở header chỉ là thông tin hiển thị** (lưu `localStorage 'notelib-user'` sau khi
  đăng nhập thành công). Backend chưa có `GET /api/me` nên F5 ở tab mới / máy khác
  frontend không tự biết bạn là ai, dù cookie session vẫn còn.
- **Trang chủ dùng dữ liệu mẫu** (`src/data/sampleData.js`) vì backend chưa có API truyện.
- **Nút "Đăng nhập với Gmail" chưa chạy thật** — cả ở bản Thymeleaf, vì `pom.xml`
  chưa có `spring-boot-starter-oauth2-client`.

## Bước tiếp theo nếu muốn SPA hoàn chỉnh (sửa backend, phần sau)

1. Thêm `GET /api/me` trả user hiện tại -> Header hỏi API thay cho localStorage.
2. Thêm `POST /api/auth/register` trả JSON lỗi từng field -> bỏ được đoạn bóc HTML.
3. Thêm `WorkController` với `GET /api/works` -> trang chủ dùng dữ liệu thật.
