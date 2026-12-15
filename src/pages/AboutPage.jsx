import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';

export default function AboutPage() {
  const { data, error, loading } = useApi('/');

  return (
    <section>
      <div className="judul-halaman">
        <div>
          <div className="eyebrow">Informasi API Backend</div>
          <h1>Tentang Aplikasi</h1>
        </div>
      </div>

      <ErrorBox error={error} />

      {loading && (
        <div className="kartu">
          <p className="kosong">Memuat informasi API…</p>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">Nama Mahasiswa</div>
              <div className="info-nilai">{data.nama}</div>
            </div>
            <div className="info-item">
              <div className="info-label">NIM / NPM</div>
              <div className="info-nilai mono">{data.npm}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Topik API</div>
              <div className="info-nilai">
                #{data.topik} — {data.topikNama}
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">Database</div>
              <div className="info-nilai">{data.database}</div>
            </div>
          </div>

          <div className="kartu kartu-isi">
            <h2>Endpoint Backend Tugas 3</h2>
            <ul className="endpoint-list">
              {(data.endpoints ?? []).map((ep) => (
                <li key={ep} className="mono">
                  {ep}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
