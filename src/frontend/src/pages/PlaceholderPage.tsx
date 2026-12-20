// Trang giữ chỗ cho các route backend đã có controller nhưng bản Thymeleaf
// còn chưa có template (top-works, top-authors, discussions, contribute...)
export default function PlaceholderPage({ title, note }: { title: string; note?: string }) {
  return (
    <main className="placeholder-page">
      <h1>{title}</h1>
      <p>{note ?? "Trang này đã có route, nội dung sẽ được dựng ở bước tiếp theo của bản React."}</p>
    </main>
  );
}
