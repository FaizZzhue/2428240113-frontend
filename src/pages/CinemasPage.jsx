import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';

export default function CinemasPage() {
  const { data, error, loading, reload } = useApi('/cinemas');
  const baris = data?.data ?? [];
  const total = data?.total ?? baris.length;

  return (
    <section>
      <div className="judul-halaman">
        <div className="judul-halaman-kiri">
          <h1>Daftar Bioskop</h1>
          {!loading && !error && <span className="badge">{total} bioskop</span>}
        </div>
        <button type="button" className="btn tipis kecil" onClick={reload} disabled={loading}>
          Muat ulang
        </button>
      </div>

      <ErrorBox error={error} />

      <div className="kartu tabel-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Bioskop</th>
              <th>Lokasi</th>
              <th>Alamat</th>
              <th>Fasilitas</th>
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
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat…</p>}
        {!loading && !error && baris.length === 0 && (
          <p className="kosong">Belum ada data bioskop.</p>
        )}
      </div>
    </section>
  );
}
