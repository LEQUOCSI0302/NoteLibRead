import type { Genre, RankedWork, Work } from "../types";

// Danh sách thể loại DỰ PHÒNG — chỉ dùng khi backend chưa chạy / API lỗi.
// Khi backend chạy, Header luôn lấy danh sách thật từ GET /api/genres.
export const FALLBACK_GENRES: Genre[] = [
  { name: "Tiên Hiệp", slug: "tien-hiep" },
  { name: "Huyền Huyễn", slug: "huyen-huyen" },
  { name: "Ngôn Tình", slug: "ngon-tinh" },
  { name: "Đô Thị", slug: "do-thi" },
  { name: "Cổ Đại", slug: "co-dai" },
  { name: "Học Đường", slug: "hoc-duong" },
  { name: "Khoa Huyễn", slug: "khoa-huyen" },
  { name: "Kiếm Hiệp", slug: "kiem-hiep" },
];

// DỮ LIỆU MẪU cho trang chủ — backend hiện CHƯA có API truyện (/api/works),
// nên các thẻ dưới đây chỉ để dựng giao diện. Có API thật thì thay file này bằng fetch.
export const SAMPLE_WORKS: Work[] = [
  { id: 1, title: "Trấn Thiên Kiếm Vực", author: "Bán Nguyệt", genre: "Tiên Hiệp", chapters: 245, views: "1.2M", rating: 4.9, updated: "10 phút trước", hot: true, desc: "Thiên tài kiếm tu bị phản bội, rơi xuống vực sâu, thức tỉnh huyết mạch cổ xưa..." },
  { id: 2, title: "Nàng Dâu Của Tổng Tài Ác Ma", author: "Mộc Trà", genre: "Ngôn Tình", chapters: 98, views: "860k", rating: 4.7, updated: "5 phút trước", desc: "" },
  { id: 3, title: "Ta Là Phản Diện Đại Ma Đầu", author: "Bán Nguyệt", genre: "Huyền Huyễn", chapters: 120, views: "932k", rating: 4.8, updated: "20 phút trước", desc: "" },
  { id: 4, title: "Cô Vợ Hợp Đồng Của CEO", author: "Hạ An", genre: "Đô Thị", chapters: 56, views: "701k", rating: 4.6, updated: "1 giờ trước", desc: "" },
  { id: 5, title: "Thanh Xuân Gửi Cho Cậu", author: "Lục Diệp", genre: "Học Đường", chapters: 32, views: "410k", rating: 4.5, updated: "2 giờ trước", desc: "" },
  { id: 6, title: "Sủng Phi Vô Song", author: "Mộc Trà", genre: "Cổ Đại", chapters: 210, views: "655k", rating: 4.7, updated: "3 giờ trước", desc: "" },
  { id: 7, title: "Tận Thế: Ta Có Hệ Thống", author: "Hắc Dạ", genre: "Khoa Huyễn", chapters: 75, views: "388k", rating: 4.4, updated: "4 giờ trước", desc: "" },
];

// cover: duong dan anh bia, vi du "/images/bia-dau-la.webp"; de trong thi hien bia tam.
// readsValue la so luot doc dang so: cap hon hoan tinh tu con so nay
// (>=15000 do, >=12000 den, >=9000 tim, >=7000 vang, con lai trang)
export const SAMPLE_RANKING: RankedWork[] = [
  { title: "Đấu La Đại Lục", cover: "", reads: "15.3k lượt đọc", readsValue: 15300 },
  { title: "Phàm Nhân Tu Tiên", cover: "", reads: "12.1k lượt đọc", readsValue: 12100 },
  { title: "Thần Mộ", cover: "", reads: "9.8k lượt đọc", readsValue: 9800 },
  { title: "Vạn Cổ Thần Đế", cover: "", reads: "7.5k lượt đọc", readsValue: 7500 },
  { title: "Nguyên Tôn", cover: "", reads: "6.2k lượt đọc", readsValue: 6200 },
];
