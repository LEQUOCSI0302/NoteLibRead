import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";
import { SAMPLE_RANKING, SAMPLE_WORKS } from "../../data/sampleData";
import { characterOfToday } from "../../data/featuredCharacters";
import "./home.css";

// Trang chủ — thiết kế lại theo phong cách trang mẫu Sĩ gửi (20/12/2026):
// nền kem ấm, tím mận đậm, tiêu đề serif 2 dòng (dòng chính đậm + dòng phụ nhạt),
// khối hero bo góc lớn, thẻ trắng bo 24px, nút pill, khoảng trắng giữa các mục rất rộng.
// CHỈ trang chủ đổi theo phong cách này — Header/Footer/Đăng nhập/Đăng ký giữ nguyên.
// Dữ liệu vẫn là MẪU trong data/sampleData.js vì backend chưa có API truyện.
export default function Home() {
  // Chips thể loại đọc cùng 1 danh sách trong store với menu header (genreSlice)
  const genres = useAppSelector((state) => state.genres.items);
  const featured = SAMPLE_WORKS[0];
  const updates = [...SAMPLE_WORKS].sort((a, b) => b.id - a.id);

  // ----- Vòng xoay 3D "Đang được đọc nhiều" (kiểu thẻ treo của trang mẫu) -----
  const works = SAMPLE_WORKS;
  const [active, setActive] = useState(0);       // thẻ đang ở giữa
  const [dragX, setDragX] = useState(0);         // kéo ngang được bao nhiêu px
  const [paused, setPaused] = useState(false);   // nút tạm dừng tự xoay
  const dragStart = useRef<number | null>(null);                // vị trí bắt đầu kéo
  const hovering = useRef(false);                // chuột đang nằm trên vòng xoay

  // Tự xoay sang thẻ kế tiếp mỗi 4 giây, trừ khi đang tạm dừng / rê chuột / kéo
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (!hovering.current && dragStart.current === null) {
        setActive((a) => (a + 1) % works.length);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [paused, works.length]);

  // Vị trí của thẻ i so với thẻ giữa: 0 = giữa, -1 = bên trái, 1 = bên phải...
  // Cộng thêm phần kéo chuột để thẻ đi theo tay, và vòng tròn lại khi qua cuối danh sách.
  function offsetOf(i: number) {
    const n = works.length;
    let o = i - active + dragX / 240;
    o = ((o % n) + n) % n;
    if (o > n / 2) o -= n;
    return o;
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    dragStart.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragStart.current === null) return;
    setDragX(e.clientX - dragStart.current);
  }

  function onPointerUp() {
    if (dragStart.current === null) return;
    // Kéo đủ xa thì chốt sang thẻ khác, kéo ít thì thẻ tự về giữa
    const steps = Math.round(dragX / 240);
    setActive((a) => ((a - steps) % works.length + works.length) % works.length);
    dragStart.current = null;
    setDragX(0);
  }

  const activeWork = works[active];

  // Nhân vật tiêu biểu hôm nay: backend quyết định (admin ghim thắng random theo ngày).
  // Backend tắt thì dùng nhân vật dự phòng trong danh sách ghi cứng.
  const [character, setCharacter] = useState(() => characterOfToday());

  useEffect(() => {
    fetch("/api/featured-character/today")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setCharacter({
              name: data.name,
              work: data.workTitle,
              hotScore: 0,
              youngLabel: data.youngLabel,
              adultLabel: data.adultLabel,
              youngImage: data.youngImage,
              adultImage: data.adultImage,
            });
          }
        })
        .catch(() => {});
  }, []);

  // Bảng xếp hạng kiểu thẻ: bấm mũi tên hai bên để chuyển Top 1..5
  const [rankIndex, setRankIndex] = useState(0);
  const ranked = SAMPLE_RANKING[rankIndex];

  // Cấp hồn hoàn tính theo lượt đọc, đúng thang màu Đấu La:
  // trắng (mười năm) < vàng (trăm năm) < tím (nghìn năm) < đen (vạn năm) < đỏ (mười vạn năm)
  const RING_TIERS = [
    { min: 15000, name: "đỏ", years: "mười vạn năm", img: "/images/hon-hoan-do.webp" },
    { min: 12000, name: "đen", years: "vạn năm", img: "/images/hon-hoan-den.webp" },
    { min: 9000, name: "tím", years: "nghìn năm", img: "/images/hon-hoan-tim.webp" },
    { min: 7000, name: "vàng", years: "trăm năm", img: "/images/hon-hoan-vang.webp" },
    { min: 0, name: "trắng", years: "mười năm", img: "/images/hon-hoan-trang.webp" },
  ];
  const ringLevel = 5 - RING_TIERS.findIndex((t) => ranked.readsValue >= t.min);
  const rings = RING_TIERS.slice(5 - ringLevel).reverse(); // vòng thấp rơi trước, vòng cao nhất nằm trên cùng

  function moveRank(step: number) {
    setRankIndex((i) => (i + step + SAMPLE_RANKING.length) % SAMPLE_RANKING.length);
  }

  // Hieu ung "den pin" tren nen tranh: ghi vi tri chuot vao 2 bien CSS --mx/--my,
  // lop hat bui trong home.css chi hien quanh diem do (mask), nhu trang mau.
  // Ra chuot tren khung anh: ghi toa do rieng cua khung vao --fx/--fy,
  // lop anh Dai Chua Te chi lo ra quanh con tro (mask trong home.css).
  function onFigureMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--fx", ((e.clientX - rect.left) / rect.width) * 100 + "%");
    e.currentTarget.style.setProperty("--fy", ((e.clientY - rect.top) / rect.height) * 100 + "%");
  }

  function onHeroMove(e: React.PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width) * 100 + "%");
    e.currentTarget.style.setProperty("--my", ((e.clientY - rect.top) / rect.height) * 100 + "%");
  }

  // Hiệu ứng hiện dần khi cuộn tới: phần tử có class "reveal"
  // sẽ được thêm class "in" khi lọt vào màn hình (CSS lo phần mờ + trượt lên).
  useEffect(() => {
    const items = document.querySelectorAll(".home2 .reveal");
    const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
      <main className="home2">
        {/* ===== Khối mở đầu: tấm tranh bo góc, chữ serif căn trái ===== */}
        <section className="home2-hero" onPointerMove={onHeroMove}>
          <div className="home2-container">
            <p className="home2-eyebrow">NoteLibRead <i></i> thư viện lưu giữ truyện của bạn</p>
            <h1 className="home2-headline">
              <span className="home2-headline-main">Mỗi câu chuyện,</span>
              <span className="home2-headline-sub">một thế giới chờ bạn mở ra.</span>
            </h1>
            <p className="home2-hero-desc">
              Lưu trữ truyện một lần, tìm được nhiều lần. Lưu lại ký thức về những câu truyện đã mang đến cảm xúc cho bạn.
            </p>
            <div className="home2-hero-actions">
              <Link className="home2-btn-primary" to="/library">
                Bắt đầu lưu <span className="home2-arrow">→</span>
              </Link>
              <a className="home2-btn-ghost" href="#the-loai">
                Khám phá thể loại
              </a>
            </div>
          </div>

          {/* Khung anh Tieu Viem: mac dinh nien thieu, ra chuot thi ban
            Dai Chua Te lo dan ra quanh con tro, khong can bam */}
          <div className="home2-hero-figure" onPointerMove={onFigureMove}>
            <img src={character.youngImage} alt={`${character.name} thời ${character.youngLabel}`} />
            <img
                className="home2-figure-adult"
                src={character.adultImage}
                alt={`${character.name} thời ${character.adultLabel}`}
            />
            <span className="home2-figure-chip chip-young">
            {character.name} • {character.youngLabel}
          </span>
            <span className="home2-figure-chip chip-adult">
            {character.name} • {character.adultLabel}
          </span>
            <span className="home2-figure-hint">Nhân vật tiêu biểu hôm nay</span>
          </div>
        </section>

        {/* ===== Cửa sổ trắng trồi lên chồng mép dưới hero: truyện nổi bật ===== */}
        <section className="home2-container">
          <article className="home2-window reveal">
            <div className="home2-window-bar">
              <span className="home2-dot dot-red"></span>
              <span className="home2-dot dot-yellow"></span>
              <span className="home2-dot dot-green"></span>
              <span className="home2-window-title">Truyện nổi bật hôm nay</span>
            </div>
            <div className="home2-featured">
              <div className="home2-featured-cover">
                <span>{featured.author}</span>
              </div>
              <div className="home2-featured-body">
                <span className="home2-tag">HOT • {featured.genre}</span>
                <h2>{featured.title}</h2>
                <p className="home2-featured-desc">{featured.desc}</p>
                <p className="home2-meta">
                  {featured.views} lượt xem &nbsp;•&nbsp; ★ {featured.rating}
                  &nbsp;•&nbsp; Chương {featured.chapters} &nbsp;•&nbsp; Cập nhật {featured.updated}
                </p>
                <div className="home2-hero-actions">
                  <button className="home2-btn-primary" type="button">
                    Đọc ngay <span className="home2-arrow">→</span>
                  </button>
                  <button className="home2-btn-ghost" type="button">
                    Thêm vào tủ truyện
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* ===== Vòng xoay 3D: truyện đang được đọc nhiều =====
          Kiểu thẻ treo của trang mẫu, cải tiến thêm tương tác:
          kéo ngang để xoay, bấm thẻ bên cạnh để đưa ra giữa,
          nút trước/sau, tự xoay và nút tạm dừng. */}
        <section className="home2-carousel-panel reveal">
          <div className="home2-section-head light">
            <h2>Đang được đọc nhiều</h2>
            <p>Kéo ngang để xoay vòng truyện, hoặc bấm vào một thẻ bên cạnh.</p>
          </div>

          <div
              className={dragStart.current !== null ? "home2-stage dragging" : "home2-stage"}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onMouseEnter={() => { hovering.current = true; }}
              onMouseLeave={() => { hovering.current = false; }}
          >
            {works.map((w, i) => {
              const o = offsetOf(i);
              const abs = Math.abs(o);
              return (
                  <article
                      key={w.id}
                      className="home2-badge"
                      style={{
                        transform:
                            `translate(-50%, -50%) ` +
                            `translateX(calc(var(--buoc) * ${o})) ` +
                            `translateZ(calc(var(--sau) * ${abs})) ` +
                            `rotateY(${o * -34}deg) rotateZ(${o * 2.5}deg) ` +
                            `scale(${1 - abs * 0.05})`,
                        opacity: abs > 2.6 ? 0 : 1 - abs * 0.16,
                        zIndex: 100 - Math.round(abs * 10),
                        pointerEvents: abs > 2.6 ? "none" : "auto",
                      }}
                      onClick={() => {
                        if (Math.abs(dragX) < 6 && i !== active) setActive(i);
                      }}
                  >
                    <span className="home2-badge-strap"></span>
                    <span className="home2-badge-clip"></span>
                    <div className="home2-badge-bar">{w.genre}</div>
                    <div className={`home2-badge-cover cover-${(i % 3) + 1}`}>
                      <span className="home2-badge-initial">{w.author.charAt(0)}</span>
                    </div>
                    <h3>{w.title}</h3>
                    <p className="home2-badge-desc">
                      {w.author} • Chương {w.chapters} • ★ {w.rating} • {w.views} lượt xem
                    </p>
                    <div className="home2-badge-foot">
                      <span className="home2-badge-logo">NoteLibRead</span>
                      <span className="home2-badge-read">Đọc ngay</span>
                    </div>
                  </article>
              );
            })}
          </div>

          <div className="home2-carousel-foot">
            <div className="home2-carousel-caption">
              <h3>{activeWork.title}</h3>
              <p>
                {activeWork.desc ||
                    `${activeWork.genre} • ${activeWork.author} • Cập nhật ${activeWork.updated}`}
              </p>
            </div>
            <div className="home2-carousel-controls">
              <button
                  type="button"
                  aria-label="Truyện trước"
                  onClick={() => setActive((a) => (a - 1 + works.length) % works.length)}
              >
                ←
              </button>
              <span className="home2-carousel-count">
              {String(active + 1).padStart(2, "0")} / {String(works.length).padStart(2, "0")}
            </span>
              <button
                  type="button"
                  aria-label="Truyện tiếp theo"
                  onClick={() => setActive((a) => (a + 1) % works.length)}
              >
                →
              </button>
              <button
                  type="button"
                  aria-label={paused ? "Tiếp tục tự xoay" : "Tạm dừng tự xoay"}
                  onClick={() => setPaused((v) => !v)}
              >
                {paused ? "▶" : "❚❚"}
              </button>
            </div>
          </div>
        </section>

        {/* ===== Panel lavender: mới cập nhật + thể loại ===== */}
        <section className="home2-panel reveal" id="the-loai">
          <div className="home2-panel-inner">
            <div className="home2-panel-text">
              <h2>
                Chương mới,
                <span>vừa lên kệ.</span>
              </h2>
              <p>
                Các bộ truyện đang ra chương đều đặn. Chọn thể loại bạn thích,
                hoặc xem ngay những chương vừa cập nhật trong ít giờ qua.
              </p>
              <div className="home2-chips">
                {genres.map((g) => (
                    <Link key={g.slug} to={`/genres/${g.slug}`}>
                      {g.name}
                    </Link>
                ))}
              </div>
            </div>
            <ul className="home2-update-list">
              {updates.map((w) => (
                  <li key={w.id}>
                    <span className="home2-update-title">{w.title}</span>
                    <span className="home2-meta">
                  Chương {w.chapters} • {w.updated}
                </span>
                  </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ===== Khối tối duy nhất: bảng xếp hạng ===== */}
        <section className="home2-dark reveal">
          <div className="home2-dark-inner">
            <div className="home2-section-head light">
              <h2>Bảng xếp hạng</h2>
              <p>Top truyện được đọc nhiều nhất mọi thời gian trên NoteLibRead.</p>
            </div>
            <div className="home2-rank-stage">
              <button
                  className="home2-rank-arrow"
                  onClick={() => moveRank(-1)}
                  aria-label="Truyện xếp hạng trước"
              >
                ←
              </button>

              <div className="home2-rank-wrap" key={rankIndex}>
                {/* Lớp hồn hoàn phía sau: nửa sau vòng bị thẻ che như góc nhìn thật */}
                <div className="home2-rings rings-back" aria-hidden="true">
                  <div className="home2-ring-glow" />
                  {rings.map((ring, i) => (
                      <img
                          key={ring.name}
                          className="home2-ring"
                          src={ring.img}
                          alt=""
                          style={{
                            "--ring-w": 420 + i * 96 + "px",
                            "--ring-bottom": i * 18 + "px",
                            animationDelay: i * 0.28 + "s",
                          } as React.CSSProperties}
                      />
                  ))}
                </div>

                <article className="home2-rank-card" key={rankIndex}>
                  <span className="home2-rank-badge">Top {rankIndex + 1}</span>

                  {/* Ảnh bìa nằm giữa thẻ, trên tên truyện; chưa có ảnh thì hiện bìa tạm */}
                  {ranked.cover ? (
                      <img className="home2-rank-cover" src={ranked.cover} alt={`Bìa ${ranked.title}`} />
                  ) : (
                      <div className="home2-rank-cover home2-rank-cover-temp" aria-hidden="true">
                        {ranked.title.charAt(0)}
                      </div>
                  )}

                  <h3 className="home2-rank-card-title">{ranked.title}</h3>
                  <p className="home2-rank-card-reads">{ranked.reads}</p>
                  <span className="home2-rank-ring-label">
                Hồn hoàn {rings[rings.length - 1].name} • {rings[rings.length - 1].years}
              </span>
                </article>

                {/* Lớp hồn hoàn phía trước: chỉ hiện nửa vòng trước, đè lên chân thẻ */}
                <div className="home2-rings rings-front" aria-hidden="true">
                  {rings.map((ring, i) => (
                      <img
                          key={ring.name}
                          className="home2-ring"
                          src={ring.img}
                          alt=""
                          style={{
                            "--ring-w": 420 + i * 96 + "px",
                            "--ring-bottom": i * 18 + "px",
                            animationDelay: i * 0.28 + "s",
                          } as React.CSSProperties}
                      />
                  ))}
                </div>
              </div>

              <button
                  className="home2-rank-arrow"
                  onClick={() => moveRank(1)}
                  aria-label="Truyện xếp hạng tiếp theo"
              >
                →
              </button>
            </div>

            <div className="home2-rank-dots">
              {SAMPLE_RANKING.map((r, i) => (
                  <button
                      key={r.title}
                      className={i === rankIndex ? "active" : ""}
                      onClick={() => setRankIndex(i)}
                      aria-label={`Xem Top ${i + 1}: ${r.title}`}
                  >
                    {i + 1}
                  </button>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Lời mời cuối trang ===== */}
        <section className="home2-cta home2-container reveal">
          <h2>
            Tủ truyện của riêng bạn,
            <span>bắt đầu từ hôm nay.</span>
          </h2>
          <p>Tạo tài khoản để lưu truyện yêu thích và đọc tiếp đúng chương đang dở.</p>
          <Link className="home2-btn-primary" to="/register">
            Tạo tài khoản miễn phí <span className="home2-arrow">→</span>
          </Link>
        </section>
      </main>
  );
}
