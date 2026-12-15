import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import MovieFormDialog from '../components/MovieFormDialog.jsx';

export default function MoviesPage() {
  const { punyaRole } = useAuth();
  const { data, error, loading, reload } = useApi('/movies');
  const [form, setForm] = useState(null);
  const [aksiError, setAksiError] = useState(null);
  const [sukses, setSukses] = useState('');

  useEffect(() => {
    if (!sukses) return undefined;
    const t = setTimeout(() => setSukses(''), 3000);
    return () => clearTimeout(t);
  }, [sukses]);

  const bolehTulis = punyaRole('user', 'admin');
  const bolehHapus = punyaRole('admin');
  const baris = data?.data ?? [];
  const total = data?.pagination?.totalItems ?? baris.length;

  const simpan = async (body) => {
    const item = form.item;
    await api(item ? `/movies/${item._id}` : '/movies', {
      method: item ? 'PUT' : 'POST',
      body,
    });
    setForm(null);
    setAksiError(null);
    setSukses(item ? 'Data film berhasil diperbarui.' : 'Film baru berhasil ditambahkan.');
    reload();
  };

  const hapus = async (m) => {
    if (!window.confirm(`Hapus film "${m.judul}"?`)) return;
    setAksiError(null);
    try {
      await api(`/movies/${m._id}`, { method: 'DELETE' });
      setSukses(`Film "${m.judul}" berhasil dihapus.`);
      reload();
    } catch (err) {
      setAksiError(err);
    }
  };

  return (
    <section>
      <div className="judul-halaman">
        <div className="judul-halaman-kiri">
          <h1>Daftar Film</h1>
          {!loading && !error && <span className="badge">{total} film</span>}
        </div>
        <div className="akun">
          <button type="button" className="btn tipis kecil" onClick={reload} disabled={loading}>
            Muat ulang
          </button>
          {bolehTulis && (
            <button type="button" className="btn utama" onClick={() => setForm({})}>
              + Tambah Film
            </button>
          )}
        </div>
      </div>

      {sukses && (
        <div className="sukses" role="status">
          {sukses}
        </div>
      )}

      <ErrorBox error={error || aksiError} />

      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Judul</th>
              <th>Genre</th>
              <th>Durasi</th>
              <th>Rating</th>
              <th>Sutradara</th>
              <th>Bioskop</th>
              <th>Pemeran</th>
              {bolehTulis && <th className="kanan">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {baris.map((m, i) => (
              <tr key={m._id}>
                <td className="mono">{i + 1}</td>
                <td><b>{m.judul}</b></td>
                <td>{m.genre}</td>
                <td className="nowrap mono">{m.durasiMenit} mnt</td>
                <td>
                  <span className="badge">{m.ratingUsia}</span>
                </td>
                <td>{m.sutradara || '—'}</td>
                <td>
                  {m.cinema ? (
                    <span title={m.cinema.alamat}>
                      {m.cinema.nama} <span className="redup">({m.cinema.lokasi})</span>
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  {Array.isArray(m.pemeran) && m.pemeran.length > 0
                    ? m.pemeran
                        .map((p) => (p.peran ? `${p.nama} (${p.peran})` : p.nama))
                        .join(', ')
                    : '—'}
                </td>
                {bolehTulis && (
                  <td className="kanan nowrap">
                    <div className="aksi-tabel">
                      <button
                        type="button"
                        className="btn tipis kecil"
                        onClick={() => setForm({ item: m })}
                      >
                        Ubah
                      </button>
                      {bolehHapus && (
                        <button
                          type="button"
                          className="btn bahaya kecil"
                          onClick={() => hapus(m)}
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat…</p>}
        {!loading && !error && baris.length === 0 && (
          <p className="kosong">Belum ada data film.</p>
        )}
      </div>

      {form && (
        <MovieFormDialog
          movie={form.item}
          onSubmit={simpan}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  );
}
