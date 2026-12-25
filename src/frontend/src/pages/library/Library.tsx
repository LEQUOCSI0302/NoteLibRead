import { useEffect, useMemo, useState } from "react";
import type { LibraryItem, LibraryStatus } from "../../types";
import "./library.css";

// Tủ truyện cá nhân: lõi ban đầu của NoteLibRead.
// Lưu truyện + đường link để sau này đọc tiếp, kèm chương đang đọc dở.
// Hiện lưu ở trình duyệt (localStorage); backend có API thì thay bằng fetch,
// giao diện và cách dùng giữ nguyên.
const STORAGE_KEY = "notelib-library";

const STATUS: { value: LibraryStatus; label: string }[] = [
  { value: "dang-doc", label: "Đang đọc" },
  { value: "cho-doc", label: "Chờ đọc" },
  { value: "da-xong", label: "Đã xong" },
];

const SEED: LibraryItem[] = [
  {
    id: "mau-1",
    title: "Đấu Phá Thương Khung (mẫu)",
    url: "https://example.com/dau-pha-thuong-khung",
    chapter: "Chương 120",
    status: "dang-doc",
    note: "Ví dụ mẫu, xóa đi và thêm truyện của bạn.",
    updatedAt: Date.now(),
  },
];

function loadLibrary(): LibraryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return SEED;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LibraryItem[]) : [];
  } catch {
    return [];
  }
}

function normalizeUrl(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
}

export default function Library() {
  const [items, setItems] = useState<LibraryItem[]>(loadLibrary);
  const [filter, setFilter] = useState<"tat-ca" | LibraryStatus>("tat-ca");
  const [keyword, setKeyword] = useState("");
  const [form, setForm] = useState({ title: "", url: "", chapter: "", status: "dang-doc" as LibraryStatus, note: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { "tat-ca": items.length };
    for (const s of STATUS) result[s.value] = items.filter((i) => i.status === s.value).length;
    return result;
  }, [items]);

  const visible = items
    .filter((i) => filter === "tat-ca" || i.status === filter)
    .filter((i) => i.title.toLowerCase().includes(keyword.trim().toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) {
      setError("Cần nhập tên truyện và đường link.");
      return;
    }
    const data = { ...form, title: form.title.trim(), url: normalizeUrl(form.url), updatedAt: Date.now() };
    if (editingId) {
      setItems(items.map((i) => (i.id === editingId ? { ...i, ...data } : i)));
    } else {
      setItems([{ id: String(Date.now()), ...data }, ...items]);
    }
    setForm({ title: "", url: "", chapter: "", status: "dang-doc", note: "" });
    setEditingId(null);
    setError("");
  }

  function startEdit(item: LibraryItem) {
    setForm({ title: item.title, url: item.url, chapter: item.chapter, status: item.status, note: item.note });
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function remove(item: LibraryItem) {
    if (window.confirm(`Xóa "${item.title}" khỏi tủ truyện?`)) {
      setItems(items.filter((i) => i.id !== item.id));
    }
  }

  return (
    <main className="library">
      <div className="library-inner">
        <p className="library-eyebrow">NoteLibRead — thư viện của riêng bạn</p>
        <h1>Tủ truyện của tôi</h1>
        <p className="library-desc">
          Lưu truyện và đường link ở đây để sau này đọc tiếp, kèm chương đang đọc dở.
          Trang chủ là mặt tiền, tủ này mới là ruột.
        </p>

        <form className="library-form" onSubmit={submit}>
          <input
            placeholder="Tên truyện"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            placeholder="Đường link đọc truyện"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
          />
          <input
            placeholder="Đang đọc tới chương mấy (không bắt buộc)"
            value={form.chapter}
            onChange={(e) => setForm({ ...form, chapter: e.target.value })}
          />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as LibraryStatus })}>
            {STATUS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <input
            placeholder="Ghi chú ngắn (không bắt buộc)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
          <button type="submit">{editingId ? "Lưu thay đổi" : "Lưu vào tủ"}</button>
          {editingId && (
            <button type="button" className="library-cancel" onClick={() => setEditingId(null)}>
              Hủy sửa
            </button>
          )}
          {error && <p className="library-error">{error}</p>}
        </form>

        <div className="library-tools">
          <div className="library-tabs">
            <button className={filter === "tat-ca" ? "active" : ""} onClick={() => setFilter("tat-ca")}>
              Tất cả ({counts["tat-ca"]})
            </button>
            {STATUS.map((s) => (
              <button
                key={s.value}
                className={filter === s.value ? "active" : ""}
                onClick={() => setFilter(s.value)}
              >
                {s.label} ({counts[s.value]})
              </button>
            ))}
          </div>
          <input
            className="library-search"
            placeholder="Tìm trong tủ..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        {visible.length === 0 ? (
          <p className="library-empty">Chưa có truyện nào ở mục này. Lưu truyện đầu tiên bằng biểu mẫu phía trên.</p>
        ) : (
          <ul className="library-list">
            {visible.map((item) => (
              <li key={item.id} className="library-item">
                <div className="library-item-main">
                  <span className="library-item-title">{item.title}</span>
                  <span className="library-item-meta">
                    {STATUS.find((s) => s.value === item.status)?.label}
                    {item.chapter ? ` • ${item.chapter}` : ""}
                    {item.note ? ` • ${item.note}` : ""}
                  </span>
                </div>
                <div className="library-item-actions">
                  <a href={item.url} target="_blank" rel="noreferrer">Đọc tiếp</a>
                  <button onClick={() => startEdit(item)}>Sửa</button>
                  <button onClick={() => remove(item)}>Xóa</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
