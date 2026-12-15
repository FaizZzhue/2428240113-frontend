import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import CinemaFormDialog from '../components/CinemaFormDialog.jsx';

export default function CinemasPage() {
  const { punyaRole } = useAuth();
  const outletCtx = useOutletContext() || {};
  const searchQuery = outletCtx.searchQuery || '';
  const { data, error, loading, reload } = useApi('/cinemas');

  const [form, setForm] = useState(null);
  const [aksiError, setAksiError] = useState(null);
  const [sukses, setSukses] = useState('');
  const [viewMode, setViewMode] = useState('cards');

  useEffect(() => {
    if (!sukses) return undefined;
    const t = setTimeout(() => setSukses(''), 3000);
    return () => clearTimeout(t);
  }, [sukses]);

  const bolehTulis = punyaRole('user', 'admin');
  const bolehHapus = punyaRole('admin');
  const semuaBioskop = useMemo(() => data?.data ?? [], [data]);
  const totalApi = data?.total ?? semuaBioskop.length;

  const baris = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return semuaBioskop;
    return semuaBioskop.filter((c) => {
      const haystack = [
        c.nama,
        c.lokasi,
        c.alamat,
        ...(Array.isArray(c.fasilitas) ? c.fasilitas : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [semuaBioskop, searchQuery]);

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
        <div>
          <div className="eyebrow">Jaringan Teater</div>
          <div className="judul-halaman-kiri">
            <h1>Daftar Bioskop</h1>
            {!loading && !error && (
              <span className="badge aksen">
                {baris.length === totalApi
                  ? `${totalApi} bioskop`
                  : `${baris.length} / ${totalApi} bioskop`}
              </span>
            )}
          </div>
        </div>

        <div className="akun">
          <div className="view-switch" role="group" aria-label="Mode tampilan">
            <button
              type="button"
              className={viewMode === 'cards' ? 'active' : undefined}
              onClick={() => setViewMode('cards')}
            >
              Kartu
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : undefined}
              onClick={() => setViewMode('table')}
            >
              Tabel
            </button>
          </div>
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

      {loading && (
        <div className="kartu">
          <p className="kosong">Memuat data bioskop…</p>
        </div>
      )}

      {!loading && !error && baris.length === 0 && (
        <div className="kartu">
          <p className="kosong">
            {searchQuery.trim()
              ? 'Tidak ada bioskop yang cocok dengan pencarian.'
              : 'Belum ada data bioskop.'}
          </p>
        </div>
      )}

      {!loading && baris.length > 0 && viewMode === 'cards' && (
        <div className="cinema-grid">
          {baris.map((c) => (
            <article key={c._id} className="cinema-card">
              <div className="cinema-card-head">
                <div>
                  <div className="cinema-card-loc">{c.lokasi}</div>
                  <h3 className="cinema-card-title">{c.nama}</h3>
                </div>
              </div>

              <p className="cinema-card-addr">{c.alamat}</p>

              {Array.isArray(c.fasilitas) && c.fasilitas.length > 0 && (
                <div className="daftar-badge">
                  {c.fasilitas.map((f) => (
                    <span key={f} className="badge">
                      {f}
                    </span>
                  ))}
                </div>
              )}

              <div className="cinema-card-foot">
                <Link
                  to={`/movies?cinema=${encodeURIComponent(c._id)}`}
                  className="link-lihat-semua"
                >
                  Lihat film yang tayang →
                </Link>
              </div>

              {bolehTulis && (
                <div className="movie-card-actions">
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
              )}
            </article>
          ))}
        </div>
      )}

      {!loading && baris.length > 0 && viewMode === 'table' && (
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
                  <td className="mono redup">{i + 1}</td>
                  <td>
                    <b>{c.nama}</b>
                  </td>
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
        </div>
      )}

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
