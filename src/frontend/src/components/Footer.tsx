import { Link } from "react-router-dom";

// Bản Thymeleaf footer chỉ là placeholder "Nội dung" — bản React giữ tối thiểu:
// 1 dòng bản quyền + vài link điều hướng, màu lấy từ lớp vai trò của header.css
export default function Footer() {
  return (
    <footer className="site-footer">
      <span>© 2026 NoteLibRead — Đọc truyện online miễn phí</span>
      <nav>
        <Link to="/discussions">Về chúng tôi</Link>
        <Link to="/contribute">Điều khoản</Link>
        <Link to="/discussions">Liên hệ</Link>
        <Link to="/contribute">Hỗ trợ</Link>
      </nav>
    </footer>
  );
}
