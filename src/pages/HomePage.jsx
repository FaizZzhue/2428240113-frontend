import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';
import { useApi } from '../useApi.js';
import {
  GENRE_STRIPS,
  cocokStripGenre,
  deskripsiFilm,
  formatDurasi,
  getPosterUntukFilm,
  skorFilm,
} from '../genrePosters.js';
import ErrorBox from '../components/ErrorBox.jsx';
import MovieDetailSpotlight from '../components/MovieDetailSpotlight.jsx';

const MYLIST_KEY = 'bioskop_mylist_2428240113';
const LIKES_KEY = 'bioskop_likes_2428240113';

function loadSet(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function HomePage() {
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const searchQuery = outletCtx.searchQuery || '';

  const moviesApi = useApi('/movies?limit=50');
  const cinemasApi = useApi('/cinemas');

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [hoveredStrip, setHoveredStrip] = useState(null);
  const [trendTab, setTrendTab] = useState('trending');
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [myList, setMyList] = useState(() => loadSet(MYLIST_KEY));
  const [likes, setLikes] = useState(() => loadSet(LIKES_KEY));

  const trendsRef = useRef(null);
  const detailRef = useRef(null);

  const semuaFilm = useMemo(() => moviesApi.data?.data ?? [], [moviesApi.data]);
  const semuaBioskop = useMemo(() => cinemasApi.data?.data ?? [], [cinemasApi.data]);

  // Jika pengguna mengetik di Search bar topbar saat di Home, filter daftar film
  const filmAktif = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return semuaFilm;
    return semuaFilm.filter((m) =>
      [m.judul, m.genre, m.sutradara, m.cinema?.nama, m.ratingUsia]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [semuaFilm, searchQuery]);

  const heroSlides = useMemo(() => semuaFilm.slice(0, 5), [semuaFilm]);
  const safeHeroIndex = heroSlides.length > 0 ? heroIndex % heroSlides.length : 0;
  const heroMovie = heroSlides[safeHeroIndex] || null;

  useEffect(() => {
    if (heroSlides.length <= 1 || heroPaused) return undefined;
    const id = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(id);
  }, [heroSlides.length, heroPaused]);

  const countPerStrip = useMemo(() => {
    const map = {};
    for (const strip of GENRE_STRIPS) {
      map[strip.id] = semuaFilm.filter((m) => cocokStripGenre(m.genre, strip)).length;
    }
    return map;
  }, [semuaFilm]);

  const jumlahFilmPerBioskop = useMemo(() => {
    const map = {};
    for (const m of semuaFilm) {
      const cid = m.cinema?._id;
      if (cid) map[cid] = (map[cid] || 0) + 1;
    }
    return map;
  }, [semuaFilm]);

  const jumlahGenreUnik = useMemo(
    () => new Set(semuaFilm.map((m) => m.genre).filter(Boolean)).size,
    [semuaFilm]
  );

  const jumlahFasilitasUnik = useMemo(() => {
    const set = new Set();
    for (const c of semuaBioskop) {
      if (Array.isArray(c.fasilitas)) {
        c.fasilitas.forEach((f) => set.add(f));
      }
    }
    return set.size;
  }, [semuaBioskop]);

  const trendsList = useMemo(() => {
    if (trendTab === 'mylist') return filmAktif.filter((m) => myList.includes(m._id));
    if (trendTab === 'epic') return filmAktif.filter((m) => Number(m.durasiMenit) >= 120);
    if (trendTab === 'family')
      return filmAktif.filter((m) => m.ratingUsia === 'SU' || m.ratingUsia === '13+');
    return filmAktif;
  }, [filmAktif, trendTab, myList]);

  const selectedMovie = useMemo(
    () => semuaFilm.find((m) => m._id === selectedMovieId) || null,
    [semuaFilm, selectedMovieId]
  );

  const toggleMyList = (id) => {
    setMyList((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(MYLIST_KEY, JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  };

  const toggleLike = (id) => {
    setLikes((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        // abaikan
      }
      return next;
    });
  };

  const bukaDetail = (movie) => {
    navigate(`/movies/${movie._id}`);
  };

  const geserTrends = (arah) => {
    trendsRef.current?.scrollBy({ left: arah * 440, behavior: 'smooth' });
  };

  const expandedStripId = hoveredStrip ?? 'drama';
  const error = moviesApi.error || cinemasApi.error;

  return (
    <div className="home-stack">
      <ErrorBox error={error} />

      {/* 1. HERO SPOTLIGHT SINEMATIK DENGAN POSTER FEATURED */}
      {!moviesApi.loading && heroMovie && (
        <section
          className="hero-spotlight hero-split"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          aria-label="Film unggulan"
        >
          <div
            className="hero-bg"
            style={{ backgroundImage: `url(${getPosterUntukFilm(heroMovie).image})` }}
            aria-hidden="true"
          />
          <div className="hero-overlay" aria-hidden="true" />

          {heroSlides.length > 1 && (
            <>
              <button
                type="button"
                className="hero-nav-arrow prev"
                onClick={() =>
                  setHeroIndex((i) => (i - 1 + heroSlides.length) % heroSlides.length)
                }
                aria-label="Film unggulan sebelumnya"
              >
                ‹
              </button>
              <button
                type="button"
                className="hero-nav-arrow next"
                onClick={() => setHeroIndex((i) => (i + 1) % heroSlides.length)}
                aria-label="Film unggulan berikutnya"
              >
                ›
              </button>
            </>
          )}

          <div className="hero-split-body">
            <div className="hero-inner">
              <div className="eyebrow" style={{ marginBottom: 10 }}>
                Sedang Tayang Pilihan · Palembang
              </div>
              <div className="hero-meta-top">
                <span>Durasi: {formatDurasi(heroMovie.durasiMenit)}</span>
                <span>•</span>
                <span className="rating-gold-badge">{heroMovie.ratingUsia}</span>
                <span>•</span>
                <span className="star-score">★ {skorFilm(heroMovie)}</span>
              </div>

              <h1 className="hero-title">{heroMovie.judul}</h1>

              <div className="hero-score-line">
                <span className="badge aksen">{heroMovie.genre}</span>
                {heroMovie.cinema && (
                  <span className="redup">{heroMovie.cinema.nama}</span>
                )}
              </div>

              <p className="hero-desc">{deskripsiFilm(heroMovie)}</p>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn-hero-play"
                  onClick={() => bukaDetail(heroMovie)}
                >
                  ▶ LIHAT DETAIL &amp; JADWAL
                </button>
                <button
                  type="button"
                  className={`btn-hero-list ${myList.includes(heroMovie._id) ? 'active' : ''}`}
                  onClick={() => toggleMyList(heroMovie._id)}
                >
                  {myList.includes(heroMovie._id) ? '✓ DI MY LIST' : '+ ADD LIST'}
                </button>
                <Link to="/movies" className="btn-hero-ghost">
                  Jelajahi Semua Film →
                </Link>
              </div>
            </div>

            {/* Poster visual tajam di sisi kanan hero agar visual hidup & tidak gelap */}
            <div className="hero-poster-showcase">
              <button
                type="button"
                className="hero-poster-card"
                onClick={() => bukaDetail(heroMovie)}
                aria-label={`Buka detail ${heroMovie.judul}`}
              >
                <img
                  src={getPosterUntukFilm(heroMovie).image}
                  alt={heroMovie.judul}
                />
                <span className="hero-poster-caption">
                  <span>{heroMovie.genre}</span>
                  <strong>{heroMovie.durasiMenit} mnt</strong>
                </span>
              </button>
            </div>
          </div>

          {heroSlides.length > 1 && (
            <div className="hero-dots" role="tablist" aria-label="Slide film unggulan">
              {heroSlides.map((s, idx) => (
                <button
                  key={s._id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeHeroIndex}
                  aria-label={`Tampilkan ${s.judul}`}
                  className={`hero-dot ${idx === safeHeroIndex ? 'active' : ''}`}
                  onClick={() => setHeroIndex(idx)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 2. RINGKASAN LIVE DARI API MONGODB */}
      <section className="home-stats-grid" aria-label="Statistik bioskop">
        <Link to="/movies" className="stat-tile">
          <span className="stat-kicker">Katalog Aktif</span>
          <strong className="stat-value mono">{semuaFilm.length}</strong>
          <span className="stat-desc">Film sedang tayang minggu ini</span>
        </Link>
        <Link to="/cinemas" className="stat-tile">
          <span className="stat-kicker">Jaringan Teater</span>
          <strong className="stat-value mono">{semuaBioskop.length}</strong>
          <span className="stat-desc">Lokasi bioskop di Palembang</span>
        </Link>
        <Link to="/movies" className="stat-tile">
          <span className="stat-kicker">Pilihan Genre</span>
          <strong className="stat-value mono">{jumlahGenreUnik}</strong>
          <span className="stat-desc">Kategori layar lebar tersedia</span>
        </Link>
        <Link to="/informasi" className="stat-tile">
          <span className="stat-kicker">Pengalaman Studio</span>
          <strong className="stat-value mono">{jumlahFasilitasUnik}+</strong>
          <span className="stat-desc">IMAX, Dolby Atmos, Premiere &amp; lainnya</span>
        </Link>
      </section>

      {/* 3. EKSPLORASI GENRE — GALERI STRIP VERTIKAL BERTINGKAT */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Eksplorasi Kategori</div>
            <h2 className="home-section-title">Pilih Suasana Tontonan Anda</h2>
          </div>
          <Link to="/movies" className="link-lihat-semua">
            Buka Katalog Lengkap →
          </Link>
        </div>

        <div className="strip-stage" style={{ marginBottom: 0 }}>
          <div
            className="strip-gallery has-focus"
            onMouseLeave={() => setHoveredStrip(null)}
            role="group"
            aria-label="Eksplorasi kategori genre film"
          >
            {GENRE_STRIPS.map((strip) => {
              const isExpanded = expandedStripId === strip.id;
              const jumlah = countPerStrip[strip.id] || 0;
              const firstGenre = semuaFilm.find((m) => cocokStripGenre(m.genre, strip))?.genre;

              return (
                <button
                  key={strip.id}
                  type="button"
                  className={[
                    'strip-card',
                    strip.offsetClass,
                    isExpanded ? 'is-expanded' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{ backgroundImage: strip.fallbackGradient }}
                  onMouseEnter={() => setHoveredStrip(strip.id)}
                  onFocus={() => setHoveredStrip(strip.id)}
                  onClick={() =>
                    navigate(
                      firstGenre ? `/movies?genre=${encodeURIComponent(firstGenre)}` : '/movies'
                    )
                  }
                >
                  <img
                    className="strip-img"
                    src={strip.image}
                    alt={strip.shortLabel}
                    loading="eager"
                  />
                  <span className="strip-vignette" aria-hidden="true" />
                  <span className="strip-content">
                    <span className="strip-label">{strip.label}</span>
                    {jumlah > 0 && <span className="strip-count">{jumlah} film</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SEDANG TAYANG — CAROUSEL POSTER HORIZONTAL + DETAIL SPOTLIGHT */}
      <section className="home-section">
        <div className="section-bar">
          <div className="section-tabs" role="tablist" aria-label="Kategori film unggulan">
            <button
              type="button"
              role="tab"
              aria-selected={trendTab === 'trending'}
              className={`section-tab ${trendTab === 'trending' ? 'active' : ''}`}
              onClick={() => setTrendTab('trending')}
            >
              ↗ Sedang Tayang
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={trendTab === 'epic'}
              className={`section-tab ${trendTab === 'epic' ? 'active' : ''}`}
              onClick={() => setTrendTab('epic')}
            >
              🔥 Durasi Epik
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={trendTab === 'family'}
              className={`section-tab ${trendTab === 'family' ? 'active' : ''}`}
              onClick={() => setTrendTab('family')}
            >
              ★ Semua Umur &amp; 13+
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={trendTab === 'mylist'}
              className={`section-tab ${trendTab === 'mylist' ? 'active' : ''}`}
              onClick={() => setTrendTab('mylist')}
            >
              + My List ({myList.length})
            </button>
          </div>
          <Link to="/movies" className="link-lihat-semua">
            Semua Film ({semuaFilm.length}) →
          </Link>
        </div>

        {moviesApi.loading ? (
          <div className="kartu">
            <p className="kosong">Memuat film sedang tayang…</p>
          </div>
        ) : trendsList.length === 0 ? (
          <div className="kartu">
            <p className="kosong">
              {trendTab === 'mylist'
                ? 'My List masih kosong. Klik tombol + pada poster untuk menyimpan film favorit Anda.'
                : 'Tidak ada film yang cocok dengan pencarian saat ini.'}
            </p>
          </div>
        ) : (
          <div className="carousel-wrap">
            <button
              type="button"
              className="carousel-btn left"
              onClick={() => geserTrends(-1)}
              aria-label="Geser ke kiri"
            >
              ‹
            </button>
            <div className="trends-track" ref={trendsRef}>
              {trendsList.map((m) => {
                const poster = getPosterUntukFilm(m);
                const inList = myList.includes(m._id);
                const liked = likes.includes(m._id);

                return (
                  <article
                    key={m._id}
                    className={`poster-card ${selectedMovieId === m._id ? 'is-selected' : ''}`}
                    onClick={() => bukaDetail(m)}
                  >
                    <div className="poster-frame">
                      <img src={poster.image} alt={m.judul} loading="lazy" />
                      <div className="poster-top-badges">
                        <span className="poster-age-badge">{m.ratingUsia}</span>
                        <button
                          type="button"
                          className={`poster-mylist-dot ${inList ? 'active' : ''}`}
                          title={inList ? 'Hapus dari My List' : 'Tambah ke My List'}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMyList(m._id);
                          }}
                        >
                          {inList ? '✓' : '+'}
                        </button>
                      </div>
                      <div className="poster-hover-overlay">
                        <span className="poster-quick-info">
                          {m.cinema?.nama || m.sutradara}
                        </span>
                        <span className="poster-quick-cta">Detail &amp; Jadwal</span>
                      </div>
                    </div>

                    <div className="poster-info">
                      <h3 className="poster-title" title={m.judul}>
                        {m.judul}
                      </h3>
                      <div className="poster-meta-bottom">
                        <span>
                          {m.genre} · {m.durasiMenit}m
                        </span>
                        <span className="poster-icons-right">
                          <button
                            type="button"
                            className={`heart-mini ${liked ? 'liked' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(m._id);
                            }}
                            aria-label={`Sukai ${m.judul}`}
                          >
                            ♥
                          </button>
                          <span className="star-score">★ {skorFilm(m)}</span>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <button
              type="button"
              className="carousel-btn right"
              onClick={() => geserTrends(1)}
              aria-label="Geser ke kanan"
            >
              ›
            </button>
          </div>
        )}

        <div ref={detailRef}>
          <MovieDetailSpotlight
            movie={selectedMovie}
            allMovies={semuaFilm}
            inMyList={selectedMovie ? myList.includes(selectedMovie._id) : false}
            isLiked={selectedMovie ? likes.includes(selectedMovie._id) : false}
            onToggleMyList={toggleMyList}
            onToggleLike={toggleLike}
            onSelectMovie={(m) => setSelectedMovieId(m._id)}
            onClose={() => setSelectedMovieId(null)}
            bolehTulis={false}
            bolehHapus={false}
          />
        </div>
      </section>

      {/* 5. JARINGAN BIOSKOP PALEMBANG (LANGSUNG DARI GET /cinemas) */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Lokasi &amp; Teater</div>
            <h2 className="home-section-title">Jaringan Bioskop Kami</h2>
          </div>
          <Link to="/cinemas" className="link-lihat-semua">
            Lihat Semua Bioskop ({semuaBioskop.length}) →
          </Link>
        </div>

        <div className="cinema-grid">
          {semuaBioskop.map((c) => {
            const jmlFilm = jumlahFilmPerBioskop[c._id] || 0;
            return (
              <article key={c._id} className="cinema-card cinema-card-rich">
                <div className="cinema-card-head">
                  <div>
                    <div className="cinema-card-loc">{c.lokasi}</div>
                    <h3 className="cinema-card-title">{c.nama}</h3>
                  </div>
                  <span className="badge aksen mono">{jmlFilm} film</span>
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
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. INFORMASI PENGUNJUNG & PENGALAMAN STUDIO */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Informasi &amp; Layanan</div>
            <h2 className="home-section-title">Pengalaman Menonton &amp; Panduan</h2>
          </div>
          <Link to="/informasi" className="link-lihat-semua">
            Buka Halaman Informasi →
          </Link>
        </div>

        <div className="info-highlights-grid">
          <Link to="/informasi" className="info-highlight-card">
            <span className="info-highlight-tag">STUDIO PREMIUM</span>
            <h3>IMAX, Premiere &amp; Dolby Atmos</h3>
            <p>
              Nikmati layar raksasa, tata suara 360 derajat, serta kursi recliner eksklusif di
              jaringan bioskop Palembang Icon, OPI Mall, dan PIM Premiere.
            </p>
          </Link>

          <Link to="/informasi" className="info-highlight-card">
            <span className="info-highlight-tag">KLASIFIKASI USIA</span>
            <h3>Panduan Rating SU, 13+, 17+, 21+</h3>
            <p>
              Pastikan pilihan film sesuai kategori usia penonton. Semua film di katalog dilengkapi
              label rating resmi dari Lembaga Sensor Film.
            </p>
          </Link>

          <Link to="/informasi" className="info-highlight-card">
            <span className="info-highlight-tag">HARGA &amp; JADWAL</span>
            <h3>Jam Tayang &amp; Tarif Tiket Harian</h3>
            <p>
              Cek estimasi tarif tiket hari kerja maupun akhir pekan, jam operasional bioskop, serta
              jawaban pertanyaan umum sebelum berkunjung.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
