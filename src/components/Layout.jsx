import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';

const MENU_PUBLIK = [
  { to: '/', label: 'HOME', end: true },
  { to: '/movies', label: 'FILM' },
  { to: '/cinemas', label: 'BIOSKOP' },
  { to: '/informasi', label: 'INFORMASI' },
];

const MENU_LOGIN = [
  { to: '/tentang', label: 'TENTANG' },
  { to: '/profil', label: 'PROFIL' },
];

const QUICK_GENRES = [
  'Action',
  'Adventure',
  'Anime',
  'Crime',
  'Drama',
  'History',
  'Horror',
  'Sci-Fi',
  'Thriller',
];

function inisial(nama) {
  if (!nama) return 'G';
  const parts = String(nama).trim().split(/[\s_.-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(nama).slice(0, 2).toUpperCase();
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  const isHome = location.pathname === '/';
  const isDetailPage = location.pathname.startsWith('/movies/');
  const hideSidebar = isHome || isDetailPage;
  const semuaMenu = user ? [...MENU_PUBLIK, ...MENU_LOGIN] : MENU_PUBLIK;
  const activeGenre = new URLSearchParams(location.search).get('genre') || '';

  return (
    <>
      {/* Garis vertikal arsitektural halus */}
      <div className="studio-grid" aria-hidden="true">
        {!hideSidebar && <span className="studio-grid-line kiri" />}
        <span className="studio-grid-line tengah" />
      </div>

      <div className="app">
        {/* Top Navbar Utama */}
        <header className="topbar topbar-nav-layout">
          <div className="topbar-left">
            <Link to="/" className="brand-wordmark">
              BIOSKOP
            </Link>
          </div>

          <nav className="topnav-menu" aria-label="Navigasi utama">
            {semuaMenu.map((m) => (
              <NavLink key={m.to} to={m.to} end={m.end}>
                {m.label}
              </NavLink>
            ))}
          </nav>

          <div className="topbar-right">
            <div className="topbar-search-compact">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari film / bioskop..."
                aria-label="Cari film atau bioskop"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                >
                  ×
                </button>
              ) : (
                <span className="topbar-search-icon" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </span>
              )}
            </div>

            {user ? (
              <div className="topbar-user-actions">
                <Link
                  to="/profil"
                  className="avatar-link"
                  title={
                    user.berlakuSampai
                      ? `Token berlaku sampai ${new Date(user.berlakuSampai).toLocaleString('id-ID')}`
                      : `Profil ${user.username}`
                  }
                >
                  <span className={`avatar-bulat ${user.role === 'admin' ? 'admin' : ''}`}>
                    {inisial(user.username)}
                  </span>
                  <span className="profile-meta">
                    <span className="profile-name">{user.username}</span>
                    <span className={`profile-role role-${user.role}`}>{user.role}</span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="btn tipis kecil"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="auth-nav-links">
                <Link className="auth-text-link" to="/register">
                  Daftar
                </Link>
                <Link className="avatar-link" to="/login">
                  <span className="avatar-bulat" aria-hidden="true">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <span>Masuk</span>
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Home dan Halaman Detail Film tampil full-width tanpa sidebar */}
        <div className={hideSidebar ? 'shell shell-full' : 'shell'}>
          {!hideSidebar && (
            <aside className="sidebar sidebar-inner-page" aria-label="Filter genre film">
              <div className="sidebar-sections">
                <div>
                  <div className="sidebar-heading">Genre</div>
                  <nav className="sidebar-quick-links" aria-label="Daftar genre">
                    <Link
                      to="/movies"
                      className={`sidebar-quick-link ${location.pathname === '/movies' && !activeGenre ? 'active' : ''}`}
                    >
                      Semua Genre
                    </Link>
                    {QUICK_GENRES.map((genre) => {
                      const isActive =
                        location.pathname === '/movies' &&
                        activeGenre.toLowerCase() === genre.toLowerCase();
                      return (
                        <Link
                          key={genre}
                          to={`/movies?genre=${encodeURIComponent(genre)}`}
                          className={`sidebar-quick-link ${isActive ? 'active' : ''}`}
                        >
                          {genre}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </div>

              <div className="sidebar-footer">
                <Link to="/" className="sidebar-back-home">
                  ← Kembali ke Home
                </Link>
                {user && (
                  <button
                    type="button"
                    className="sidebar-logout"
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                  >
                    KELUAR
                  </button>
                )}
                <span className="sidebar-nim mono">2428240113</span>
              </div>
            </aside>
          )}

          <main className={hideSidebar ? 'konten konten-home' : 'konten'}>
            <Outlet context={{ searchQuery, setSearchQuery }} />

            <footer className="site-footer">
              <div className="site-footer-grid">
                <div>
                  <Link to="/" className="brand-wordmark" style={{ fontSize: '1.65rem' }}>
                    BIOSKOP
                  </Link>
                  <p className="footer-tagline">
                    Portal katalog film dan jaringan bioskop Palembang dengan pengalaman layar
                    lebar IMAX, Dolby Atmos, dan Premiere.
                  </p>
                </div>

                <div className="footer-col">
                  <h4>Navigasi</h4>
                  <Link to="/">Home</Link>
                  <Link to="/movies">Daftar Film</Link>
                  <Link to="/cinemas">Jaringan Bioskop</Link>
                  <Link to="/informasi">Informasi &amp; Tarif</Link>
                </div>

                <div className="footer-col">
                  <h4>Operasional</h4>
                  <span>Setiap Hari · 11.00 – 22.00 WIB</span>
                  <span>Palembang, Sumatera Selatan</span>
                  <span className="mono">NIM 2428240113 · PAW 2</span>
                </div>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </>
  );
}
