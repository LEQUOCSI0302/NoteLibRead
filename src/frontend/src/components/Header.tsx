import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { toggleTheme } from "../store/themeSlice";
import {loginSuccess, logoutUser} from "../store/authSlice";
import { fetchGenres } from "../store/genreSlice";

// Header chuyển từ templates/layout/header.html + static/js/header.js sang React:
// - Thể loại, dark mode, user: đọc từ Redux store (store/genreSlice, themeSlice, authSlice)
// - Menu user / menu ngôn ngữ mở-đóng là state cục bộ của riêng header -> giữ useState
export default function Header() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector((state) => state.auth.user);
  const dark = useAppSelector((state) => state.theme.dark);
  const genres = useAppSelector((state) => state.genres.items);

  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [keyword, setKeyword] = useState("");

  const langRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLLIElement>(null);
  const handleScrollToTop = () => window.scrollTo( {top: 0, behavior: "smooth" } );
  // Lấy danh sách thể loại thật từ backend — qua thunk của genreSlice, fetch 1 lần cho cả app
  useEffect(() => {
    dispatch(fetchGenres());
  }, [dispatch]);

  // Dark mode: cứ state trong store đổi là gán/gỡ class trên body
  // (việc lưu localStorage do store.js tự làm qua store.subscribe)
  useEffect(() => {
    document.body.classList.toggle("dark-mode", dark);
  }, [dark]);

  // Bấm ra ngoài thì đóng menu ngôn ngữ / menu user
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  // lấy dữ liệu ảnh và username của user hiện tại từ backend (nếu đã login) để lưu vào store
  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.username) dispatch(loginSuccess({ username: data.username, avatarUrl: data.avatarUrl ?? null }));
        })
        .catch(() => {});
  }, [dispatch]);
  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) navigate(`/search?q=${encodeURIComponent(keyword.trim())}`);
  };

  const onLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    setUserOpen(false);
    await dispatch(logoutUser());
    navigate("/");
  };

  return (
    <header>
      <div className="header-top">
        <div className="logo-buffalo">
          <Link to="/ " onClick={handleScrollToTop}>
            <img className="logo-sang" src="/images/logo-nolinre.png" alt="NoLinre" />
            <img className="logo-toi" src="/images/logo-nolinre-kem.png" alt="NoLinre" />
          </Link>
        </div>

        <nav className="nav_menu">
          <ul>
            <li><NavLink to="/" onClick={handleScrollToTop}>Trang chủ</NavLink></li>
            <li><NavLink to="/library" onClick={handleScrollToTop}>Tủ truyện</NavLink></li>
            <li><NavLink to="/top-works" onClick={handleScrollToTop}>Top Tác Phẩm</NavLink></li>
            <li><NavLink to="/top-authors" onClick={handleScrollToTop}>Top Tác Giả</NavLink></li>
            <li><NavLink to="/discussions" onClick={handleScrollToTop}>Thảo luận</NavLink></li>

            <li className="genre-dropdown">
              <a href="#" className="genre-dropdown-toggle" onClick={(e) => e.preventDefault()}>Thể loại</a>
              <ul className="genre-dropdown-menu" id="genreMenu">
                {genres.map((genre) => (
                  <li key={genre.slug}>
                    <Link to={`/genres/${genre.slug}`}>{genre.name}</Link>
                  </li>
                ))}
              </ul>
            </li>

            <li><NavLink to="/contribute">Cống hiến</NavLink></li>

            {user === null ? (
              <li><NavLink to="/login">Đăng nhập</NavLink></li>
            ) : (
              <li className={`user-dropdown${userOpen ? " active" : ""}`} ref={userRef}>
                <a href="#" className="user-toogle" onClick={(e) => { e.preventDefault(); setUserOpen(!userOpen); }}>
                  <img
                      src={user.avatarUrl || "/images/default-avt.jpg"}
                      alt="Avatar"
                      className="user-avatar"
                      referrerPolicy="no-referrer"
                      onError={(e) => { e.currentTarget.src = "/images/default-avt.jpg"; }}
                  />
                  <span>{user.username}</span>
                </a>
                <ul className="user-menu">
                  <li><Link to="/profile" onClick={() => setUserOpen(false)}>Hồ sơ</Link></li>
                  <li><Link to="/settings" onClick={() => setUserOpen(false)}>Cài đặt</Link></li>
                  <li><a href="#" onClick={onLogout}>Đăng xuất</a></li>
                </ul>
              </li>
            )}
          </ul>
        </nav>
      </div>

      <div className="header-bottom">
        <form className="search-box" onSubmit={onSearch}>
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" aria-label="Tìm kiếm">
            <i className="fa-solid fa-magnifying-glass" style={{ color: "rgb(255, 255, 255)" }}></i>
          </button>
        </form>

        <div className="header-utils">
          <button className="btn-darkmode" onClick={() => dispatch(toggleTheme())} type="button" id="darkModeBtn">
            {dark ? "☀️" : "🌙"}
          </button>

          <div className="lang-dropdown" ref={langRef}>
            <button className="lang-toggle" onClick={() => setLangOpen(!langOpen)} type="button">🌐</button>
            <ul className={`lang-menu${langOpen ? " show" : ""}`} id="langMenu">
              <li><a href="#" onClick={(e) => e.preventDefault()}><span className="lang-icon">🇻🇳</span><span>Tiếng Việt</span></a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}><span className="lang-icon">🇺🇸</span><span>English</span></a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}><span className="lang-icon">🇯🇵</span><span>日本語</span></a></li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
