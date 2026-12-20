// Kiểu dữ liệu dùng chung toàn ứng dụng.
// Định kiểu ở một chỗ: gõ sai tên trường hay truyền nhầm kiểu sẽ bị
// TypeScript bắt lỗi ngay lúc viết, thay vì chạy lên mới vỡ.

export interface Genre {
  name: string;
  slug: string;
}

export interface Work {
  id: number;
  title: string;
  author: string;
  genre: string;
  chapters: number;
  views: string;
  rating: number;
  updated: string;
  hot?: boolean;
  desc: string;
}

export interface RankedWork {
  title: string;
  cover: string;
  reads: string;
  readsValue: number;
}

export interface FeaturedCharacter {
  name: string;
  work: string;
  hotScore: number;
  youngLabel: string;
  adultLabel: string;
  youngImage: string;
  adultImage: string;
}

export type LibraryStatus = "dang-doc" | "cho-doc" | "da-xong";

export interface LibraryItem {
  id: string;
  title: string;
  url: string;
  chapter: string;
  status: LibraryStatus;
  note: string;
  updatedAt: number;
}

export interface DisplayUser {
  username: string;
  avatarUrl: string | null;
}
