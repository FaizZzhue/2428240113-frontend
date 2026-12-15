import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import { getPosterUntukFilm, skorFilm } from '../genrePosters.js';
import ErrorBox from '../components/ErrorBox.jsx';
import MovieDetailSpotlight from '../components/MovieDetailSpotlight.jsx';
import MovieFormDialog from '../components/MovieFormDialog.jsx';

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

export default function MoviesPage() {
  const { punyaRole } = useAuth();
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const searchQuery = outletCtx.searchQuery || '';
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, error, loading, reload } = useApi('/movies?limit=50');

  const searchKey = searchParams.toString();
  const initialGenre = searchParams.get('genre');
  const initialCinema = searchParams.get('cinema') || '';

  const [prevSearchKey, setPrevSearchKey] = useState(searchKey);
  const [form, setForm] = useState(null);
  const [aksiError, setAksiError] = useState(null);
  const [sukses, setSukses] = useState('');
  const [selectedGenres, setSelectedGenres] = useState(() =>
    initialGenre ? [initialGenre] : []
  );
  const [sortBy, setSortBy] = useState('latest');
  const [selectedCinemaId, setSelectedCinemaId] = useState(initialCinema);
  const [maxDuration, setMaxDuration] = useState(160);
  const [onlyMyList, setOnlyMyList] = useState(false);

  if (searchKey !== prevSearchKey) {
    setPrevSearchKey(searchKey);
    setSelectedGenres(initialGenre ? [initialGenre] : []);
    setSelectedCinemaId(initialCinema);
    setOnlyMyList(false);
  }
  const [viewMode, setViewMode] = useState('posters'); // posters | cards | table
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [myList, setMyList] = useState(() => loadSet(MYLIST_KEY));
  const [likes, setLikes] = useState(() => loadSet(LIKES_KEY));

  const detailRef = useRef(null);

  useEffect(() => {
    if (!sukses) return undefined;
    const t = setTimeout(() => setSukses(''), 3000);
    return () => clearTimeout(t);
  }, [sukses]);

  const bolehTulis = punyaRole('user', 'admin');
  const bolehHapus = punyaRole('admin');
  const semuaFilm = useMemo(() => data?.data ?? [], [data]);
  const totalApi = data?.pagination?.totalItems ?? semuaFilm.length;

  const daftarGenre = useMemo(() => {
    const set = new Set(semuaFilm.map((m) => m.genre).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [semuaFilm]);

  const daftarBioskop = useMemo(() => {
    const map = new Map();
    for (const m of semuaFilm) {
      if (m.cinema?._id && !map.has(m.cinema._id)) {
        map.set(m.cinema._id, m.cinema);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.nama.localeCompare(b.nama));
  }, [semuaFilm]);

  const baris = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = semuaFilm.filter((m) => {
      if (onlyMyList && !myList.includes(m._id)) {
        return false;
      }
      if (selectedGenres.length > 0) {
        const matchGenre = selectedGenres.some(
          (g) => String(m.genre || '').toLowerCase() === g.toLowerCase()
        );
        if (!matchGenre) return false;
      }
      if (selectedCinemaId && m.cinema?._id !== selectedCinemaId) {
        return false;
      }
      if (Number(m.durasiMenit) > maxDuration) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        m.judul,
        m.genre,
        m.ratingUsia,
        m.sutradara,
        m.cinema?.nama,
        m.cinema?.lokasi,
        ...(Array.isArray(m.pemeran) ? m.pemeran.flatMap((p) => [p.nama, p.peran]) : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...filtered];
    if (sortBy === 'az') {
      sorted.sort((a, b) => a.judul.localeCompare(b.judul));
    } else if (sortBy === 'longest') {
      sorted.sort((a, b) => Number(b.durasiMenit) - Number(a.durasiMenit));
    } else if (sortBy === 'shortest') {
      sorted.sort((a, b) => Number(a.durasiMenit) - Number(b.durasiMenit));
    }
    return sorted;
  }, [semuaFilm, onlyMyList, myList, selectedGenres, selectedCinemaId, maxDuration, searchQuery, sortBy]);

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

  const toggleGenrePill = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const bukaDetailFilm = (movie) => {
    navigate(`/movies/${movie._id}`);
  };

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
      if (selectedMovieId === m._id) setSelectedMovieId(null);
      setSukses(`Film "${m.judul}" berhasil dihapus.`);
      reload();
    } catch (err) {
      setAksiError(err);
    }
  };

  const resetSemuaFilter = () => {
    setSelectedGenres([]);
    setSelectedCinemaId('');
    setMaxDuration(160);
    setSortBy('latest');
    setOnlyMyList(false);
    if (searchParams.toString()) setSearchParams({});
  };

  const adaFilterAktif =
    selectedGenres.length > 0 ||
    selectedCinemaId !== '' ||
    maxDuration < 160 ||
    onlyMyList ||
    searchQuery.trim() !== '';

  return (
    <section>
      <div className="judul-halaman">
        <div>
          <div className="eyebrow">Katalog API Tugas 3</div>
          <div className="judul-halaman-kiri">
            <h1>Daftar Film</h1>
            {!loading && !error && (
              <span className="badge aksen">
                {baris.length === totalApi
                  ? `${totalApi} film`
                  : `${baris.length} / ${totalApi} film`}
              </span>
            )}
          </div>
        </div>

        <div className="akun">
          <div className="view-switch" role="group" aria-label="Mode tampilan">
            <button
              type="button"
              className={viewMode === 'posters' ? 'active' : undefined}
              onClick={() => setViewMode('posters')}
            >
              Poster
            </button>
            <button
              type="button"
              className={viewMode === 'cards' ? 'active' : undefined}
              onClick={() => setViewMode('cards')}
            >
              Detail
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
              + Tambah Film
            </button>
          )}
        </div>
      </div>

      {/* Multi-select Red Genre Pills + My List Filter */}
      {daftarGenre.length > 0 && (
        <div className="genre-pills-bar" role="group" aria-label="Filter genre">
          <button
            type="button"
            className={`genre-pill ${selectedGenres.length === 0 && !onlyMyList ? 'active' : ''}`}
            onClick={() => {
              setSelectedGenres([]);
              setOnlyMyList(false);
            }}
          >
            Semua
          </button>
          {daftarGenre.map((genre) => {
            const aktif = selectedGenres.includes(genre);
            return (
              <button
                key={genre}
                type="button"
                className={`genre-pill ${aktif ? 'active' : ''}`}
                onClick={() => toggleGenrePill(genre)}
              >
                {genre}
              </button>
            );
          })}
          <button
            type="button"
            className={`genre-pill ${onlyMyList ? 'active' : ''}`}
            onClick={() => setOnlyMyList((v) => !v)}
          >
            + My List ({myList.length})
          </button>
        </div>
      )}

      {/* Sortir, Filter Bioskop & Slider Durasi Maksimal */}
      <div className="catalog-controls-bar">
        <div className="sort-group">
          <span className="sort-label">Urutkan:</span>
          <button
            type="button"
            className={`sort-pill ${sortBy === 'latest' ? 'active' : ''}`}
            onClick={() => setSortBy('latest')}
          >
            Terbaru
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === 'az' ? 'active' : ''}`}
            onClick={() => setSortBy('az')}
          >
            A–Z
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === 'longest' ? 'active' : ''}`}
            onClick={() => setSortBy('longest')}
          >
            Terpanjang
          </button>
          <button
            type="button"
            className={`sort-pill ${sortBy === 'shortest' ? 'active' : ''}`}
            onClick={() => setSortBy('shortest')}
          >
            Terpendek
          </button>

          {daftarBioskop.length > 0 && (
            <select
              className="cinema-filter-select"
              value={selectedCinemaId}
              onChange={(e) => setSelectedCinemaId(e.target.value)}
              aria-label="Filter berdasarkan bioskop"
            >
              <option value="">Semua Bioskop</option>
              {daftarBioskop.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.nama}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="duration-slider-wrap">
          <span>Durasi maks:</span>
          <input
            type="range"
            min="90"
            max="160"
            step="5"
            value={maxDuration}
            onChange={(e) => setMaxDuration(Number(e.target.value))}
            aria-label="Durasi maksimal film"
          />
          <strong className="mono">{maxDuration}m</strong>
          {adaFilterAktif && (
            <button type="button" className="strip-reset-btn" onClick={resetSemuaFilter}>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Panel Detail Inline Saat Poster / Film Diklik */}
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
          bolehTulis={bolehTulis}
          bolehHapus={bolehHapus}
          onEdit={(m) => setForm({ item: m })}
          onDelete={hapus}
        />
      </div>

      {sukses && (
        <div className="sukses" role="status">
          {sukses}
        </div>
      )}

      <ErrorBox error={error || aksiError} />

      {loading && (
        <div className="kartu">
          <p className="kosong">Memuat katalog film…</p>
        </div>
      )}

      {!loading && !error && baris.length === 0 && (
        <div className="kartu">
          <p className="kosong">
            {adaFilterAktif
              ? 'Tidak ada film yang cocok dengan filter saat ini.'
              : 'Belum ada data film.'}
          </p>
        </div>
      )}

      {/* Mode 1: Grid Poster Vertikal 2:3 Interaktif */}
      {!loading && baris.length > 0 && viewMode === 'posters' && (
        <div className="poster-grid">
          {baris.map((m) => {
            const poster = getPosterUntukFilm(m);
            const inList = myList.includes(m._id);
            const liked = likes.includes(m._id);

            return (
              <article
                key={m._id}
                className={`poster-card ${selectedMovieId === m._id ? 'is-selected' : ''}`}
                onClick={() => bukaDetailFilm(m)}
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
                      {m.sutradara ? `Sutradara: ${m.sutradara}` : m.genre}
                    </span>
                    <span className="poster-quick-cta">
                      {selectedMovieId === m._id ? 'Tutup Detail' : 'Detail & Jadwal'}
                    </span>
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
      )}

      {/* Mode 2: Kartu Detail Lengkap */}
      {!loading && baris.length > 0 && viewMode === 'cards' && (
        <div className="movie-grid">
          {baris.map((m) => {
            const poster = getPosterUntukFilm(m);
            const daftarPemeran =
              Array.isArray(m.pemeran) && m.pemeran.length > 0
                ? m.pemeran
                    .map((p) => (p.peran ? `${p.nama} (${p.peran})` : p.nama))
                    .join(', ')
                : '—';

            return (
              <article
                key={m._id}
                className="movie-card"
                onClick={() => bukaDetailFilm(m)}
                style={{ cursor: 'pointer' }}
              >
                <div
                  className="movie-poster-thumb"
                  style={{ backgroundImage: poster.fallbackGradient }}
                >
                  <img src={poster.image} alt={m.judul} loading="lazy" />
                  <span className="movie-poster-rating">{m.ratingUsia}</span>
                </div>

                <div className="movie-card-body">
                  <div className="movie-card-top">
                    <h3 className="movie-card-title">{m.judul}</h3>
                  </div>

                  <div className="movie-card-sub">
                    <span className="movie-genre-pill">{m.genre}</span>
                    <span>•</span>
                    <span className="mono">{m.durasiMenit} mnt</span>
                  </div>

                  <div className="movie-meta-list">
                    <div className="movie-meta-row">
                      <span className="movie-meta-label">Sutradara</span>
                      <span>{m.sutradara || '—'}</span>
                    </div>
                    <div className="movie-meta-row">
                      <span className="movie-meta-label">Bioskop</span>
                      <span title={m.cinema?.alamat}>
                        {m.cinema ? `${m.cinema.nama} (${m.cinema.lokasi})` : '—'}
                      </span>
                    </div>
                    <div className="movie-meta-row">
                      <span className="movie-meta-label">Pemeran</span>
                      <span>{daftarPemeran}</span>
                    </div>
                  </div>

                  {bolehTulis && (
                    <div
                      className="movie-card-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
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
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Mode 3: Tabel Editorial Gelap */}
      {!loading && baris.length > 0 && viewMode === 'table' && (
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
                <tr key={m._id} onClick={() => bukaDetailFilm(m)} style={{ cursor: 'pointer' }}>
                  <td className="mono redup">{i + 1}</td>
                  <td>
                    <b>{m.judul}</b>
                  </td>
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
                    <td className="kanan nowrap" onClick={(e) => e.stopPropagation()}>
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
        </div>
      )}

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
