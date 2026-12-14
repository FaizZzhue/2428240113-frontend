import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';

export default function MoviesPage() {
  const { data, error, loading, reload } = useApi('/movies');
  const baris = data?.data ?? [];
  const total = data?.pagination?.totalItems ?? baris.length;

  return (
    <section>
      <div className="judul-halaman">
        <div className="judul-halaman-kiri">
          <h1>Daftar Film</h1>
          {!loading && !error && <span className="badge">{total} film</span>}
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
              <th>Judul</th>
              <th>Genre</th>
              <th>Durasi</th>
              <th>Rating</th>
              <th>Sutradara</th>
              <th>Bioskop</th>
              <th>Pemeran</th>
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
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="kosong">Memuat…</p>}
        {!loading && !error && baris.length === 0 && (
          <p className="kosong">Belum ada data film.</p>
        )}
      </div>
    </section>
  );
}
