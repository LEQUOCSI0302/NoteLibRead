import { BrowserRouter, Outlet, Route, Routes, useParams, useSearchParams } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Library from "./pages/Library";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PlaceholderPage from "./pages/PlaceholderPage";

// Layout cho các trang thường: Header + nội dung + Footer.
// Trang Đăng nhập / Đăng ký tự render Header/Footer bên trong wrapper riêng của chúng
// (giống hệt cách bản Thymeleaf chèn layout/header vào từng trang auth).
function MainLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

function GenrePage() {
  const { slug } = useParams();
  return (
    <PlaceholderPage
      title={`Thể loại: ${slug}`}
      note="Trang thể loại — danh sách truyện theo thể loại sẽ hiện ở đây khi backend có API truyện."
    />
  );
}

function SearchPage() {
  const [params] = useSearchParams();
  return (
    <PlaceholderPage
      title="Kết quả tìm kiếm"
      note={`Từ khóa: "${params.get("q") ?? ""}" — chức năng tìm kiếm sẽ nối API ở bước tiếp theo.`}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/library" element={<Library />} />
            <Route path="/top-works" element={<PlaceholderPage title="Top Tác Phẩm" />} />
            <Route path="/top-authors" element={<PlaceholderPage title="Top Tác Giả" />} />
            <Route path="/discussions" element={<PlaceholderPage title="Thảo luận" />} />
            <Route path="/contribute" element={<PlaceholderPage title="Cống hiến" />} />
            <Route path="/genres/:slug" element={<GenrePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/profile" element={<PlaceholderPage title="Hồ sơ" />} />
            <Route path="/settings" element={<PlaceholderPage title="Cài đặt" />} />
          </Route>

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
    </BrowserRouter>
  );
}
