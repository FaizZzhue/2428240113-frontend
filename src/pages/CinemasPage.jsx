import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import CinemaFormDialog from '../components/CinemaFormDialog.jsx';

export default function CinemasPage() {
  const { punyaRole } = useAuth();
  const { data, error, loading, reload } = useApi('/cinemas');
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
  const total = data?.total ?? baris.length;

  const simpan = async (body) => {
    const item = form.item;
    await api(item ? `/cinemas/${item._id}` : '/cinemas', {
      method: item ? 'PUT' : 'POST',
      body,
    });
    setForm(null);
    setAksiError(null);
    setSukses(item ? 'Data bioskop berhasil diperbarui.' : 'Bioskop baru berhasil ditambahkan.');
    reload();
  };

  const hapus = async (c) => {
    if (!window.confirm(`Hapus bioskop "${c.nama}"?`)) return;
    setAksiError(null);
    try {
      await api(`/cinemas/${c._id}`, { method: 'DELETE' });
      setSukses(`Bioskop "${c.nama}" berhasil dihapus.`);
      reload();
    } catch (err) {
      setAksiError(err);
    }
  };

  return (
    <section>
      <div className="judul-halaman">
        <div className="judul-halaman-kiri">
          <h1>Daftar Bioskop</h1>
          {!loading && !error && <span className="badge">{total} bioskop</span>}
        </div>
        <div className="akun">
          <button type="button" className="btn tipis kecil" onClick={reload} disabled={loading}>
            Muat ulang
          </button>
          {bolehTulis && (
            <button type="button" className="btn utama" onClick={() => setForm({})}>
              + Tambah Bioskop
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
              <th>Nama Bioskop</th>
              <th>Lokasi</th>
              <th>Alamat</th>
              <th>Fasilitas</th>
              {bolehTulis && <th className="kanan">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {baris.map((c, i) => (
              <tr key={c._id}>
                <td className="mono">{i + 1}</td>
                <td><b>{c.nama}</b></td>
                <td>{c.lokasi}</td>
                <td>{c.alamat}</td>
                <td>
                  {Array.isArray(c.fasilitas) && c.fasilitas.length > 0 ? (
                    <div className="daftar-badge">
                      {c.fasilitas.map((f) => (
                        <span key={f} className="badge">
                          {f}
                        </span>
                      ))}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
                {bolehTulis && (
                  <td className="kanan nowrap">
                    <div className="aksi-tabel">
                      <button
                        type="button"
                        className="btn tipis kecil"
                        onClick={() => setForm({ item: c })}
                      >
                        Ubah
                      </button>
                      {bolehHapus && (
                        <button
                          type="button"
                          className="btn bahaya kecil"
                          onClick={() => hapus(c)}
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
          <p className="kosong">Belum ada data bioskop.</p>
        )}
      </div>

      {form && (
        <CinemaFormDialog
          cinema={form.item}
          onSubmit={simpan}
          onClose={() => setForm(null)}
        />
      )}
    </section>
  );
}
