import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import ErrorBox from '../components/ErrorBox.jsx';

const INITIAL_FORM = {
  username: '',
  email: '',
  password: '',
  konfirmasiPassword: '',
  alamat: {
    jalan: '',
    kota: '',
  },
};

// Validasi sisi klien untuk form register (termasuk field bersarang alamat.jalan & alamat.kota)
function validasiRegister(v) {
  const errs = {};

  if (!v.username.trim()) {
    errs.username = 'Username wajib diisi.';
  } else if (v.username.trim().length < 3) {
    errs.username = 'Username minimal 3 karakter.';
  } else if (!/^[a-zA-Z0-9_]+$/.test(v.username.trim())) {
    errs.username = 'Username hanya boleh berisi huruf, angka, dan garis bawah (_).';
  }

  if (!v.email.trim()) {
    errs.email = 'Email wajib diisi.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) {
    errs.email = 'Format email tidak valid.';
  }

  if (!v.password) {
    errs.password = 'Password wajib diisi.';
  } else if (v.password.length < 8) {
    errs.password = 'Password minimal 8 karakter.';
  } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(v.password)) {
    errs.password = 'Password harus mengandung minimal 1 huruf dan 1 angka.';
  }

  if (!v.konfirmasiPassword) {
    errs.konfirmasiPassword = 'Konfirmasi password wajib diisi.';
  } else if (v.konfirmasiPassword !== v.password) {
    errs.konfirmasiPassword = 'Konfirmasi password tidak sama dengan password.';
  }

  if (!v.alamat.jalan.trim()) {
    errs['alamat.jalan'] = 'Alamat jalan wajib diisi.';
  }

  if (!v.alamat.kota.trim()) {
    errs['alamat.kota'] = 'Kota wajib diisi.';
  } else if (v.alamat.kota.trim().length < 2) {
    errs['alamat.kota'] = 'Nama kota minimal 2 karakter.';
  }

  return errs;
}

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [busy, setBusy] = useState(false);

  const tujuan = location.state?.from || '/movies';
  if (user) return <Navigate to={tujuan} replace />;

  // Update field tingkat atas secara immutable
  const ubah = (name, value) => {
    setForm((s) => ({ ...s, [name]: value }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  // Update state bersarang `alamat.{key}` secara immutable
  const ubahAlamat = (key, value) => {
    const errorKey = `alamat.${key}`;
    setForm((s) => ({
      ...s,
      alamat: { ...s.alamat, [key]: value },
    }));
    setFieldErrors((prev) => {
      if (!prev[errorKey]) return prev;
      const next = { ...prev };
      delete next[errorKey];
      return next;
    });
  };

  const kirim = async (e) => {
    e.preventDefault();
    setApiError(null);

    const errs = validasiRegister(form);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setBusy(true);

    const payload = {
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      alamat: {
        jalan: form.alamat.jalan.trim(),
        kota: form.alamat.kota.trim(),
      },
    };

    try {
      await register(payload);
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

      <form className="kartu auth" style={{ width: 'min(490px, 100%)' }} onSubmit={kirim} noValidate>
        <h1>Daftar Akun</h1>
        <p className="redup" style={{ marginTop: 2, marginBottom: 18 }}>
          Bioskop &amp; Film — 2428240113
        </p>

        <ErrorBox error={apiError} />

        <label className="field">
          <span>
            Username <i className="wajib">*</i>
          </span>
          <input
            className={fieldErrors.username ? 'input-invalid' : undefined}
            value={form.username}
            onChange={(e) => ubah('username', e.target.value)}
            placeholder="mis. faiz_2428"
            autoComplete="username"
            autoFocus
          />
          {fieldErrors.username && <small className="field-error">{fieldErrors.username}</small>}
        </label>

        <label className="field">
          <span>
            Email <i className="wajib">*</i>
          </span>
          <input
            type="email"
            className={fieldErrors.email ? 'input-invalid' : undefined}
            value={form.email}
            onChange={(e) => ubah('email', e.target.value)}
            placeholder="mis. faiz@example.com"
            autoComplete="email"
          />
          {fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}
        </label>

        <div className="baris-dua">
          <label className="field">
            <span>
              Password <i className="wajib">*</i>
            </span>
            <input
              type="password"
              className={fieldErrors.password ? 'input-invalid' : undefined}
              value={form.password}
              onChange={(e) => ubah('password', e.target.value)}
              placeholder="Min. 8 karakter"
              autoComplete="new-password"
            />
            {fieldErrors.password ? (
              <small className="field-error">{fieldErrors.password}</small>
            ) : (
              <small className="redup">Minimal 8 karakter, huruf &amp; angka</small>
            )}
          </label>

          <label className="field">
            <span>
              Konfirmasi Password <i className="wajib">*</i>
            </span>
            <input
              type="password"
              className={fieldErrors.konfirmasiPassword ? 'input-invalid' : undefined}
              value={form.konfirmasiPassword}
              onChange={(e) => ubah('konfirmasiPassword', e.target.value)}
              placeholder="Ulangi password"
              autoComplete="new-password"
            />
            {fieldErrors.konfirmasiPassword && (
              <small className="field-error">{fieldErrors.konfirmasiPassword}</small>
            )}
          </label>
        </div>

        <fieldset className="fieldset-grup">
          <legend>Alamat (State Bersarang: alamat.jalan &amp; alamat.kota)</legend>
          <div className="baris-dua">
            <label className="field">
              <span>
                Jalan <i className="wajib">*</i>
              </span>
              <input
                className={fieldErrors['alamat.jalan'] ? 'input-invalid' : undefined}
                value={form.alamat.jalan}
                onChange={(e) => ubahAlamat('jalan', e.target.value)}
                placeholder="mis. Jl. Jenderal Sudirman No. 10"
              />
              {fieldErrors['alamat.jalan'] && (
                <small className="field-error">{fieldErrors['alamat.jalan']}</small>
              )}
            </label>

            <label className="field">
              <span>
                Kota <i className="wajib">*</i>
              </span>
              <input
                className={fieldErrors['alamat.kota'] ? 'input-invalid' : undefined}
                value={form.alamat.kota}
                onChange={(e) => ubahAlamat('kota', e.target.value)}
                placeholder="mis. Palembang"
              />
              {fieldErrors['alamat.kota'] && (
                <small className="field-error">{fieldErrors['alamat.kota']}</small>
              )}
            </label>
          </div>
        </fieldset>

        <button type="submit" className="btn utama lebar" disabled={busy}>
          {busy ? 'Memproses…' : 'Daftar'}
        </button>

        <p className="redup tengah" style={{ marginBottom: 0, marginTop: 18, fontSize: '0.84rem' }}>
          Sudah punya akun? <Link to="/login">Masuk</Link>
          {' · '}
          <Link to="/movies">Lihat katalog</Link>
        </p>
      </form>
    </div>
  );
}
