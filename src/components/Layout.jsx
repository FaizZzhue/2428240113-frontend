import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';

const MENU = [
  { to: '/movies', label: 'Film' },
  { to: '/cinemas', label: 'Bioskop' },
  { to: '/tentang', label: 'Tentang' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
            <NavLink to="/profil">Profil</NavLink>
          </nav>
          <div className="akun">
            {user ? (
              <>
                <span
                  className="nama-user"
                  title={
                    user.berlakuSampai
                      ? `Token berlaku sampai ${new Date(user.berlakuSampai).toLocaleString('id-ID')}`
                      : undefined
                  }
                >
                  {user.username}{' '}
                  <span className={`badge role-${user.role}`}>{user.role}</span>
                </span>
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
              </>
            ) : (
              <>
                <Link className="btn tipis kecil" to="/register">
                  Daftar
                </Link>
                <Link className="btn utama kecil" to="/login">
                  Masuk
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="konten">
        <Outlet />
      </main>
    </div>
  );
}
