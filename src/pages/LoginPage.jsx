import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import ErrorBox from '../components/ErrorBox.jsx';

function validasiLogin(username, password) {
  const errs = {};
  if (!username.trim()) errs.username = 'Username wajib diisi.';
  if (!password) errs.password = 'Password wajib diisi.';
  return errs;
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [busy, setBusy] = useState(false);

  const tujuan = location.state?.from || '/movies';
  if (user) return <Navigate to={tujuan} replace />;

  const kirim = async (e) => {
    e.preventDefault();
    setApiError(null);

    const errs = validasiLogin(username, password);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setBusy(true);
    try {
      await login(username.trim(), password);
      navigate(tujuan, { replace: true });
    } catch (err) {
      setApiError(err);
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="studio-grid" aria-hidden="true">
        <span className="studio-grid-line kiri" />
        <span className="studio-grid-line tengah" />
        <span className="studio-grid-line kanan" />
      </div>

      <div className="auth-brand-top">
        <Link to="/movies" className="brand-wordmark">
          BIOSKOP
        </Link>
      </div>

      <form className="kartu auth" onSubmit={kirim} noValidate>
        <h1>Masuk</h1>
        <p className="redup" style={{ marginTop: 2, marginBottom: 18 }}>
          Bioskop &amp; Film — 2428240113
        </p>

        {location.state?.from && (
          <p className="redup" style={{ fontSize: '0.84rem', marginTop: 0 }}>
            Silakan masuk terlebih dahulu untuk mengakses{' '}
            <span className="mono">{location.state.from}</span>.
          </p>
        )}

        <ErrorBox error={apiError} />

        <label className="field">
          <span>
            Username <i className="wajib">*</i>
          </span>
          <input
            className={fieldErrors.username ? 'input-invalid' : undefined}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setFieldErrors((p) => ({ ...p, username: '' }));
            }}
            placeholder="Masukkan username"
            autoComplete="username"
            autoFocus
          />
          {fieldErrors.username && <small className="field-error">{fieldErrors.username}</small>}
        </label>

        <label className="field">
          <span>
            Password <i className="wajib">*</i>
          </span>
          <input
            type="password"
            className={fieldErrors.password ? 'input-invalid' : undefined}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setFieldErrors((p) => ({ ...p, password: '' }));
            }}
            placeholder="Masukkan password"
            autoComplete="current-password"
          />
          {fieldErrors.password && <small className="field-error">{fieldErrors.password}</small>}
        </label>

        <button type="submit" className="btn utama lebar" disabled={busy}>
          {busy ? 'Memproses…' : 'Masuk'}
        </button>

        <p className="redup tengah" style={{ marginBottom: 0, marginTop: 18, fontSize: '0.84rem' }}>
          Belum punya akun? <Link to="/register">Daftar</Link>
          {' · '}
          <Link to="/movies">Lihat katalog</Link>
        </p>
      </form>
    </div>
  );
}
