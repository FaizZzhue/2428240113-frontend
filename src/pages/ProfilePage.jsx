import { useNavigate } from 'react-router';
import { tokenStore } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function ProfilePage() {
  const { user, logout, punyaRole } = useAuth();
  const navigate = useNavigate();
  const token = tokenStore.get();

  const formatTanggal = (val) => {
    if (!val) return '—';
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString('id-ID');
  };

  return (
    <section>
      <div className="judul-halaman">
        <div>
          <div className="eyebrow">Sesi &amp; Otorisasi JWT</div>
          <div className="judul-halaman-kiri">
            <h1>Profil Pengguna</h1>
            <span className={`badge role-${user.role}`}>{user.role}</span>
          </div>
        </div>
        <button
          type="button"
          className="btn bahaya"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Keluar
        </button>
      </div>

      <div className="info-grid">
        <div className="info-item">
          <div className="info-label">Username</div>
          <div className="info-nilai">{user.username}</div>
        </div>
        <div className="info-item">
          <div className="info-label">Peran (Role)</div>
          <div className="info-nilai">
            <span className={`badge role-${user.role}`}>{user.role}</span>
          </div>
        </div>
        <div className="info-item">
          <div className="info-label">ID Pengguna</div>
          <div className="info-nilai mono">{user.id ?? user._id ?? '—'}</div>
        </div>
        <div className="info-item">
          <div className="info-label">Token Berlaku Sampai</div>
          <div className="info-nilai mono">{formatTanggal(user.berlakuSampai)}</div>
        </div>
      </div>

      <div className="kartu kartu-isi" style={{ marginBottom: 16 }}>
        <h2>Hak Akses CRUD</h2>
        <div className="tabel-wrap">
          <table>
            <thead>
              <tr>
                <th>Aksi</th>
                <th>Status untuk akun Anda</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Melihat daftar Film &amp; Bioskop (GET)</td>
                <td>
                  <span className="badge">Diizinkan</span>
                </td>
              </tr>
              <tr>
                <td>Menambah &amp; Mengubah Film / Bioskop (POST, PUT)</td>
                <td>
                  <span className="badge">
                    {punyaRole('user', 'admin') ? 'Diizinkan' : 'Tidak diizinkan'}
                  </span>
                </td>
              </tr>
              <tr>
                <td>Menghapus Film / Bioskop (DELETE — khusus admin)</td>
                <td>
                  <span className={`badge ${punyaRole('admin') ? 'role-admin' : ''}`}>
                    {punyaRole('admin') ? 'Diizinkan (Admin)' : 'Khusus Admin'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="kartu kartu-isi">
        <h2>Status Token JWT (localStorage)</h2>
        <p className="redup" style={{ marginTop: 0 }}>
          Token dikirim otomatis melalui Axios request interceptor pada header{' '}
          <code className="mono">Authorization: Bearer &lt;token&gt;</code>.
        </p>
        <pre className="preview-json mono">
          {token ? `${token.slice(0, 36)}… (${token.length} karakter)` : 'Tidak ada token'}
        </pre>
      </div>
    </section>
  );
}
