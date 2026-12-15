import { useState } from 'react';
import {
  deskripsiFilm,
  formatDurasi,
  getPosterUntukFilm,
  skorFilm,
} from '../genrePosters.js';

const JAM_TAYANG = ['12:30', '15:00', '17:45', '20:15', '22:00'];

export default function MovieDetailSpotlight({
  movie,
  allMovies,
  inMyList,
  isLiked,
  onToggleMyList,
  onToggleLike,
  onSelectMovie,
  onClose,
  bolehTulis,
  bolehHapus,
  onEdit,
  onDelete,
}) {
  const [activeTab, setActiveTab] = useState('info');
  const [selectedJam, setSelectedJam] = useState(JAM_TAYANG[1]);

  if (!movie) return null;

  const poster = getPosterUntukFilm(movie);
  const skor = skorFilm(movie);
  const serupa = allMovies
    .filter(
      (m) =>
        m._id !== movie._id &&
        (m.genre?.toLowerCase() === movie.genre?.toLowerCase() ||
          m.cinema?._id === movie.cinema?._id)
    )
    .slice(0, 4);

  return (
    <div className="detail-spotlight" role="region" aria-label={`Detail ${movie.judul}`}>
      <div
        className="detail-spotlight-bg"
        style={{ backgroundImage: `url(${poster.image})` }}
        aria-hidden="true"
      />
      <div className="detail-spotlight-overlay" aria-hidden="true" />

      <button
        type="button"
        className="detail-close-btn"
        onClick={onClose}
        aria-label="Tutup detail film"
      >
        ×
      </button>

      <div className="detail-spotlight-inner">
        <div className="detail-top-meta">
          <span className="rating-gold-badge">{movie.ratingUsia}</span>
          <span className="detail-duration">Durasi: {formatDurasi(movie.durasiMenit)} ({movie.durasiMenit} mnt)</span>
        </div>

        <div className="detail-score-row">
          <span className="star-score">★ {skor}</span>
          <span className="detail-genre-chain">
            {movie.genre}
            {movie.cinema ? ` · ${movie.cinema.nama}` : ''}
          </span>
        </div>

        <h2 className="detail-title">{movie.judul}</h2>

        {/* Isi dinamis berdasarkan sub-tab yang dipilih */}
        <div className="detail-tab-panel">
          {activeTab === 'info' && (
            <>
              <p className="detail-desc">{deskripsiFilm(movie)}</p>
              <div className="detail-facts">
                <div>
                  <span className="detail-fact-label">Sutradara</span>
                  <strong>{movie.sutradara || '—'}</strong>
                </div>
                <div>
                  <span className="detail-fact-label">Bioskop</span>
                  <strong>{movie.cinema ? movie.cinema.nama : '—'}</strong>
                </div>
                <div>
                  <span className="detail-fact-label">Alamat</span>
                  <strong>{movie.cinema?.alamat || '—'}</strong>
                </div>
              </div>
            </>
          )}

          {activeTab === 'cast' && (
            <div className="detail-cast-grid">
              <div className="detail-cast-card">
                <span className="detail-fact-label">Sutradara</span>
                <strong>{movie.sutradara || 'Tidak dicantumkan'}</strong>
              </div>
              {Array.isArray(movie.pemeran) && movie.pemeran.length > 0 ? (
                movie.pemeran.map((p, idx) => (
                  <div key={`${p.nama}-${idx}`} className="detail-cast-card">
                    <span className="detail-fact-label">Pemeran</span>
                    <strong>{p.nama}</strong>
                    <span className="redup">sebagai {p.peran || 'Pemeran'}</span>
                  </div>
                ))
              ) : (
                <p className="redup">Belum ada daftar pemeran.</p>
              )}
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="detail-schedule-box">
              <p className="detail-desc" style={{ marginBottom: 12 }}>
                <strong>{movie.cinema?.nama || 'Bioskop Partner'}</strong> —{' '}
                {movie.cinema?.alamat || 'Alamat belum tersedia'}
              </p>
              <div className="jam-list" role="group" aria-label="Pilih jam tayang">
                {JAM_TAYANG.map((jam) => (
                  <button
                    key={jam}
                    type="button"
                    className={`jam-pill ${selectedJam === jam ? 'active' : ''}`}
                    onClick={() => setSelectedJam(jam)}
                  >
                    {jam} WIB
                  </button>
                ))}
              </div>
              <p className="redup" style={{ fontSize: '0.8rem', marginTop: 10, marginBottom: 0 }}>
                Jadwal dipilih: <strong style={{ color: '#fff' }}>{selectedJam} WIB</strong> · Studio{' '}
                {movie.ratingUsia === 'SU' ? 'Regular 2D' : 'Deluxe Atmos'}
              </p>
            </div>
          )}

          {activeTab === 'similar' && (
            <div className="detail-similar-grid">
              {serupa.length > 0 ? (
                serupa.map((sim) => {
                  const sp = getPosterUntukFilm(sim);
                  return (
                    <button
                      key={sim._id}
                      type="button"
                      className="detail-similar-item"
                      onClick={() => onSelectMovie(sim)}
                    >
                      <img src={sp.image} alt={sim.judul} />
                      <div>
                        <strong>{sim.judul}</strong>
                        <span>
                          {sim.genre} · {sim.durasiMenit} mnt
                        </span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="redup">Belum ada film serupa lainnya.</p>
              )}
            </div>
          )}
        </div>

        {/* Tombol aksi utama + CRUD berbasis role */}
        <div className="detail-actions">
          <button
            type="button"
            className="btn-hero-play"
            onClick={() => setActiveTab('schedule')}
          >
            ▶ LIHAT JADWAL
          </button>
          <button
            type="button"
            className={`btn-hero-list ${inMyList ? 'active' : ''}`}
            onClick={() => onToggleMyList(movie._id)}
          >
            {inMyList ? '✓ DI MY LIST' : '+ ADD LIST'}
          </button>

          {bolehTulis && (
            <button
              type="button"
              className="btn tipis"
              onClick={() => onEdit(movie)}
            >
              Ubah Film
            </button>
          )}
          {bolehHapus && (
            <button
              type="button"
              className="btn bahaya"
              onClick={() => onDelete(movie)}
            >
              Hapus
            </button>
          )}
        </div>

        {/* Bar bawah tab ala referensi Netflix */}
        <div className="detail-bottom-bar">
          <div className="detail-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'info'}
              className={activeTab === 'info' ? 'active' : undefined}
              onClick={() => setActiveTab('info')}
            >
              INFORMASI UMUM
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cast'}
              className={activeTab === 'cast' ? 'active' : undefined}
              onClick={() => setActiveTab('cast')}
            >
              PEMERAN &amp; KRU
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'schedule'}
              className={activeTab === 'schedule' ? 'active' : undefined}
              onClick={() => setActiveTab('schedule')}
            >
              JADWAL BIOSKOP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'similar'}
              className={activeTab === 'similar' ? 'active' : undefined}
              onClick={() => setActiveTab('similar')}
            >
              SERUPA ({serupa.length})
            </button>
          </div>

          <div className="detail-bottom-icons">
            <button
              type="button"
              className={`icon-circle-btn ${isLiked ? 'liked' : ''}`}
              onClick={() => onToggleLike(movie._id)}
              title={isLiked ? 'Hapus dari favorit' : 'Sukai film ini'}
              aria-label="Sukai film"
            >
              ♥
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
