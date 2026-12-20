import type { FeaturedCharacter } from "../types";

// Danh sách nhân vật tiêu biểu của trang chủ, kèm điểm "hot" của bộ phim/truyện.
// Muốn thêm nhân vật mới: bỏ 2 ảnh vào public/images/ rồi thêm 1 khối
// giống hệt khối Tiêu Viêm ở dưới. Code tự chọn người hot nhất, không sửa gì thêm.
export const FEATURED_CHARACTERS: FeaturedCharacter[] = [
  {
    name: "Tiêu Viêm",
    work: "Đấu Phá Thương Khung",
    hotScore: 100, // điểm hot hiện tại, phim nào đang sốt thì cho điểm cao hơn
    youngLabel: "Niên thiếu",
    adultLabel: "Đại Chúa Tể",
    youngImage: "/images/tieu-viem-nien-thieu.webp",
    adultImage: "/images/tieu-viem-dai-chua-te.webp",
  },
  // Ví dụ thêm nhân vật thứ hai (bỏ dấu // và đổi tên ảnh cho đúng):
  // {
  //   name: "Đường Tam",
  //   work: "Đấu La Đại Lục",
  //   hotScore: 90,
  //   youngLabel: "Thiếu niên",
  //   adultLabel: "Hải Thần",
  //   youngImage: "/images/duong-tam-thieu-nien.webp",
  //   adultImage: "/images/duong-tam-hai-than.webp",
  // },
];

// Chọn nhân vật tiêu biểu hôm nay theo độ hot:
// 1) Lọc ra những người có hotScore cao nhất (phim đang hot nhất).
// 2) Nếu nhiều người bằng điểm nhau thì xoay vòng theo ngày trong nhóm đó,
//    nên cùng một ngày ai vào cũng thấy một người, qua ngày mới đổi người kế tiếp.
//
// Sau này backend có dữ liệu thật (lượt xem/lượt đọc trong 24 giờ) thì
// hotScore lấy từ API, ví dụ GET /api/featured-character trả về đúng
// cấu trúc trên, phần chọn lựa ở frontend giữ nguyên không phải sửa.
export function characterOfToday(): FeaturedCharacter {
  const maxScore = Math.max(...FEATURED_CHARACTERS.map((c) => c.hotScore));
  const hottest = FEATURED_CHARACTERS.filter((c) => c.hotScore === maxScore);
  const dayNumber = Math.floor(Date.now() / 86400000); // 86400000 = số mili giây trong 1 ngày
  return hottest[dayNumber % hottest.length];
}
