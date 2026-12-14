import { Link, NavLink, Outlet } from 'react-router';

const MENU = [
  { to: '/movies', label: 'Film' },
  { to: '/cinemas', label: 'Bioskop' },
  { to: '/tentang', label: 'Tentang' },
];

export default function Layout() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            Bioskop &amp; Film
          </Link>
          <nav className="menu">
            {MENU.map((m) => (
              <NavLink key={m.to} to={m.to}>
                {m.label}
              </NavLink>
            ))}
          </nav>
          <div className="akun">
            <span className="badge mono">2428240113</span>
          </div>
        </div>
      </header>
      <main className="konten">
        <Outlet />
      </main>
    </div>
  );
}
