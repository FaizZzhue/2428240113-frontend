import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import {
  GENRE_STRIPS,
  deskripsiFilm,
  formatDurasi,
  getPosterUntukFilm,
  skorFilm,
} from '../genrePosters.js';
import ErrorBox from '../components/ErrorBox.jsx';
import MovieFormDialog from '../components/MovieFormDialog.jsx';

const MYLIST_KEY = 'bioskop_mylist_2428240113';
const LIKES_KEY = 'bioskop_likes_2428240113';
const RATING_KEY = 'bioskop_user_ratings_2428240113';
const JAM_TAYANG = ['12:30', '15:00', '17:45', '20:15', '22:00'];

function loadArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadMap(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { punyaRole } = useAuth();

  const { data, error, loading, reload } = useApi(`/movies/${id}`);
  const allMoviesApi = useApi('/movies?limit=50');

  const [myList, setMyList] = useState(() => loadArray(MYLIST_KEY));
  const [likes, setLikes] = useState(() => loadArray(LIKES_KEY));
  const [userRatings, setUserRatings] = useState(() => loadMap(RATING_KEY));
  const [selectedJam, setSelectedJam] = useState(JAM_TAYANG[1]);
  const [showJadwal, setShowJadwal] = useState(false);
  const [activePhotoSet, setActivePhotoSet] = useState(0);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [aksiError, setAksiError] = useState(null);

  const bolehTulis = punyaRole('user', 'admin');
  const bolehHapus = punyaRole('admin');
  const movie = data?.data || null;
  const semuaFilm = useMemo(() => allMoviesApi.data?.data ?? [], [allMoviesApi.data]);

  const { prevMovie, nextMovie } = useMemo(() => {
    if (!semuaFilm.length) return { prevMovie: null, nextMovie: null };
    const idx = semuaFilm.findIndex((m) => m._id === id);
    if (idx === -1) return { prevMovie: null, nextMovie: semuaFilm[0] || null };
    return {
      prevMovie: semuaFilm[(idx - 1 + semuaFilm.length) % semuaFilm.length],
      nextMovie: semuaFilm[(idx + 1) % semuaFilm.length],
    };
  }, [semuaFilm, id]);

  // 6 frame galeri sinematik menggunakan poster lokal .webp (tanpa broken external URL)
  const galleryPhotos = useMemo(() => {
    if (!movie) return [];
    const utama = getPosterUntukFilm(movie);
    const lainnya = GENRE_STRIPS.filter((s) => s.id !== utama.id);
    const ordered = [utama, ...lainnya];
    const start = (activePhotoSet * 3) % ordered.length;
    const frames = [];
    for (let i = 0; i < 6; i += 1) {
      const item = ordered[(start + i) % ordered.length];
      frames.push({
        id: `${item.id}-${i}`,
        src: item.image,
        label: i === 0 ? `${movie.judul} — Main Still` : `${item.shortLabel} Atmosphere`,
        pos: i % 3 === 0 ? 'center 20%' : i % 3 === 1 ? 'center 42%' : 'center 65%',
      });
    }
    return frames;
  }, [movie, activePhotoSet]);

  const toggleMyList = () => {
    if (!movie) return;
    setMyList((prev) => {
      const next = prev.includes(movie._id)
        ? prev.filter((x) => x !== movie._id)
        : [...prev, movie._id];
      try {
        localStorage.setItem(MYLIST_KEY, JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  };

  const toggleLike = () => {
    if (!movie) return;
    setLikes((prev) => {
      const next = prev.includes(movie._id)
        ? prev.filter((x) => x !== movie._id)
        : [...prev, movie._id];
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  };

  const setBintang = (stars) => {
    if (!movie) return;
    setUserRatings((prev) => {
      const next = { ...prev, [movie._id]: stars };
      try {
        localStorage.setItem(RATING_KEY, JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  };

  const simpan = async (body) => {
    await api(`/movies/${movie._id}`, { method: 'PUT', body });
    setFormOpen(false);
    setAksiError(null);
    reload();
  };

  const hapus = async () => {
    if (!window.confirm(`Hapus film "${movie.judul}"?`)) return;
    setAksiError(null);
    try {
      await api(`/movies/${movie._id}`, { method: 'DELETE' });
      navigate('/movies', { replace: true });
    } catch (err) {
      setAksiError(err);
    }
  };

  if (loading) {
    return (
      <div className="kartu">
        <p className="kosong">Memuat detail film…</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <section>
        <ErrorBox error={error || { message: 'Film tidak ditemukan.' }} />
        <Link to="/movies" className="btn tipis">
          ← Kembali ke Daftar Film
        </Link>
      </section>
    );
  }

  const poster = getPosterUntukFilm(movie);
  const inMyList = myList.includes(movie._id);
  const liked = likes.includes(movie._id);
  const baseScore = Number(skorFilm(movie));
  const personalStars = userRatings[movie._id] ?? Math.round(baseScore / 2);
  const displayScore = userRatings[movie._id]
    ? (userRatings[movie._id] * 1.8 + 0.8).toFixed(1)
    : baseScore.toFixed(1);

  // Perhitungan SVG circular gauge ring (radius 46 -> keliling ~289)
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, Number(displayScore) / 10));
  const strokeDashoffset = circumference * (1 - progress);

  const tahunRilis = movie.createdAt ? new Date(movie.createdAt).getFullYear() : 2026;
  const daftarPemeran =
    Array.isArray(movie.pemeran) && movie.pemeran.length > 0
      ? movie.pemeran.map((p) => (p.peran ? `${p.nama} (${p.peran})` : p.nama)).join(', ')
      : 'Belum dicantumkan';

  return (
    <div className="detail-page">
      <ErrorBox error={aksiError} />

      {/* 1. HERO ATMOSFERIK ATAS */}
      <section className="dp-hero">
        <div
          className="dp-hero-bg"
          style={{ backgroundImage: `url(${poster.image})` }}
          aria-hidden="true"
        />
        <div className="dp-hero-gradient" aria-hidden="true" />

        <div className="dp-hero-content">
          <Link to="/movies" className="dp-back-chip">
            ← Katalog Film
          </Link>

          <h1 className="dp-hero-title">{movie.judul}</h1>

          <div className="dp-meta-strip">
            <span>{tahunRilis}</span>
            <span>•</span>
            <span className="dp-rating-box">{movie.ratingUsia}</span>
            <span>•</span>
            <span>Film</span>
            <span>•</span>
            <span>{formatDurasi(movie.durasiMenit)}</span>
          </div>

          <div className="dp-hero-actions">
            <button
              type="button"
              className="dp-pill-btn primary"
              onClick={() => setShowJadwal((v) => !v)}
            >
              ▶ {showJadwal ? 'Tutup Jadwal' : 'Jadwal Tayang'}
            </button>
            <button
              type="button"
              className={`dp-pill-btn glass ${inMyList ? 'active' : ''}`}
              onClick={toggleMyList}
            >
              {inMyList ? '✓ Di My List' : '+ My List'}
            </button>

            {bolehTulis && (
              <button
                type="button"
                className="dp-pill-btn glass"
                onClick={() => setFormOpen(true)}
              >
                Ubah
              </button>
            )}
            {bolehHapus && (
              <button type="button" className="dp-pill-btn danger" onClick={hapus}>
                Hapus
              </button>
            )}
          </div>

          {showJadwal && (
            <div className="dp-jadwal-drawer">
              <div className="dp-jadwal-head">
                <strong>{movie.cinema?.nama || 'Bioskop Partner'}</strong>
                <span className="redup">{movie.cinema?.alamat || 'Palembang'}</span>
              </div>
              <div className="jam-list">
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
              <p className="redup" style={{ fontSize: '0.78rem', margin: '10px 0 0' }}>
                Jadwal dipilih: <strong style={{ color: '#fff' }}>{selectedJam} WIB</strong> ·{' '}
                {movie.cinema?.fasilitas?.join(' · ') || 'Regular Studio'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 2. BAGIAN INFO 3 KOLOM (POSTER + METADATA + GAUGE RING & VINYL) */}
      <section className="dp-info-section">
        <div className="dp-pill-heading">
          <span>ⓘ</span> info
        </div>

        <div className="dp-info-grid">
          {/* Kolom Kiri: Poster + Add to favorites + 5-Star Rating */}
          <div className="dp-poster-col">
            <div className="dp-poster-card">
              <img src={poster.image} alt={movie.judul} />
              <div className="dp-poster-bottom-bar">
                <button
                  type="button"
                  className={`dp-fav-pill ${inMyList ? 'active' : ''}`}
                  onClick={toggleMyList}
                >
                  {inMyList ? '✓ Added to favorites' : '+ Add to favorites'}
                </button>
                <button
                  type="button"
                  className={`dp-heart-circle ${liked ? 'liked' : ''}`}
                  onClick={toggleLike}
                  aria-label="Sukai film"
                >
                  ♥
                </button>
              </div>
            </div>

            <div className="dp-stars-row" role="group" aria-label="Beri rating bintang">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`dp-star-btn ${star <= personalStars ? 'filled' : ''}`}
                  onClick={() => setBintang(star)}
                  title={`Beri ${star} bintang`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          {/* Kolom Tengah: Metadata Editorial */}
          <div className="dp-meta-col">
            <div className="dp-meta-block">
              <span className="dp-meta-key">title:</span>
              <strong className="dp-meta-val">{movie.judul}</strong>
            </div>

            <div className="dp-meta-block">
              <span className="dp-meta-key">casts:</span>
              <span className="dp-meta-val">{daftarPemeran}</span>
            </div>

            <div className="dp-meta-block">
              <span className="dp-meta-key">director:</span>
              <span className="dp-meta-val">{movie.sutradara || '—'}</span>
            </div>

            <div className="dp-meta-block">
              <span className="dp-meta-key">cinema:</span>
              <span className="dp-meta-val">
                {movie.cinema
                  ? `${movie.cinema.nama} — ${movie.cinema.alamat}`
                  : '—'}
              </span>
            </div>

            <div className="dp-meta-block">
              <span className="dp-meta-key">synopsis:</span>
              <span className="dp-meta-val dp-meta-synopsis">{deskripsiFilm(movie)}</span>
            </div>

            <div className="dp-meta-block">
              <span className="dp-meta-key">genre &amp; studio:</span>
              <div className="dp-tag-pills">
                <Link
                  to={`/movies?genre=${encodeURIComponent(movie.genre)}`}
                  className="dp-tag-pill"
                >
                  {movie.genre}
                </Link>
                <span className="dp-tag-pill">{movie.ratingUsia}</span>
                {Array.isArray(movie.cinema?.fasilitas) &&
                  movie.cinema.fasilitas.slice(0, 3).map((f) => (
                    <span key={f} className="dp-tag-pill subtle">
                      {f}
                    </span>
                  ))}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Circular Score Ring + Vinyl Soundtrack/Screening Card */}
          <div className="dp-gauge-col">
            <div className="dp-gauge-wrap">
              <svg className="dp-gauge-svg" viewBox="0 0 112 112" aria-label={`Skor ${displayScore} dari 10`}>
                <circle className="dp-gauge-track" cx="56" cy="56" r={radius} />
                <circle
                  className="dp-gauge-fill"
                  cx="56"
                  cy="56"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="dp-gauge-center">
                <span className="dp-gauge-star">★</span>
                <strong className="dp-gauge-num">{displayScore}</strong>
                <span className="dp-gauge-sub">out of 10</span>
              </div>
            </div>
            <span className="dp-gauge-note">
              {userRatings[movie._id] ? 'note: personal rating' : 'note: rating katalog bioskop'}
            </span>

            {/* Kartu Vinyl Soundtrack / Screening */}
            <div className="dp-vinyl-showcase" title={`Tayang di ${movie.cinema?.nama || 'Bioskop'}`}>
              <div className="dp-vinyl-disc" aria-hidden="true">
                <span className="dp-vinyl-hole" />
              </div>
              <div className="dp-vinyl-sleeve">
                <img src={poster.image} alt={`Soundtrack ${movie.judul}`} />
                <div className="dp-vinyl-overlay">
                  <span>OFFICIAL SCREENING</span>
                  <strong>{movie.judul}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. GALERI PHOTOS 3 KOLOM */}
      <section className="dp-photos-section">
        <div className="dp-photos-header">
          <span className="dp-pill-heading">
            <span>◐</span> photos
          </span>
        </div>

        <div className="dp-photos-grid">
          {galleryPhotos.map((ph) => (
            <button
              key={ph.id}
              type="button"
              className="dp-photo-tile"
              onClick={() => setLightboxImg(ph)}
            >
              <img src={ph.src} alt={ph.label} style={{ objectPosition: ph.pos }} loading="lazy" />
            </button>
          ))}
        </div>

        <div className="dp-photos-dots" role="tablist" aria-label="Halaman galeri foto">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activePhotoSet === idx}
              className={`hero-dot ${activePhotoSet === idx ? 'active' : ''}`}
              onClick={() => setActivePhotoSet(idx)}
            />
          ))}
        </div>

        <p className="dp-tagline-quote">
          “Saksikan pengalaman layar lebar terbaik di {movie.cinema?.nama || 'jaringan bioskop kami'}.”
        </p>
      </section>

      {/* 4. FOOTER NAVIGASI FILM SEBELUMNYA / BERIKUTNYA */}
      <div className="dp-bottom-nav">
        <Link to="/movies" className="dp-bottom-link">
          ← semua film
        </Link>
        <span className="dp-bottom-center mono">
          {movie.genre} · {movie.durasiMenit} mnt
        </span>
        <div className="dp-bottom-pager">
          {prevMovie && (
            <Link to={`/movies/${prevMovie._id}`} className="dp-bottom-link">
              ‹ prev
            </Link>
          )}
          {nextMovie && (
            <Link to={`/movies/${nextMovie._id}`} className="dp-bottom-link strong">
              next →
            </Link>
          )}
        </div>
      </div>

      {/* Lightbox sederhana saat foto galeri diklik */}
      {lightboxImg && (
        <div
          className="dp-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
        >
          <div className="dp-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="detail-close-btn"
              onClick={() => setLightboxImg(null)}
              aria-label="Tutup foto"
            >
              ×
            </button>
            <img src={lightboxImg.src} alt={lightboxImg.label} />
            <p>{lightboxImg.label}</p>
          </div>
        </div>
      )}

      {formOpen && (
        <MovieFormDialog
          movie={movie}
          onSubmit={simpan}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  );
}
