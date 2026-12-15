// Katalog strip genre vertikal bergaya Modern Netflix (Sandhill Studio)
// Setiap strip dipetakan ke poster lokal di /posters/* dan kata kunci genre dari API Tugas 3.
export const GENRE_STRIPS = [
  {
    id: 'adventure',
    label: 'Action &\nAdventure',
    shortLabel: 'Action & Adventure',
    image: '/posters/adventure.webp',
    fallbackGradient: 'linear-gradient(180deg, #3c3428 0%, #1d1914 60%, #0e0e11 100%)',
    keywords: ['action', 'adventure', 'petualangan', 'aksi'],
    offsetClass: 'strip-pos-1',
    accent: '#d99b52',
  },
  {
    id: 'anime',
    label: 'Anime',
    shortLabel: 'Anime',
    image: '/posters/anime.webp',
    fallbackGradient: 'linear-gradient(180deg, #6e1d14 0%, #241013 55%, #0e0e11 100%)',
    keywords: ['anime', 'animasi', 'animation'],
    offsetClass: 'strip-pos-2',
    accent: '#e85d44',
  },
  {
    id: 'thriller',
    label: 'Thriller',
    shortLabel: 'Thriller',
    image: '/posters/thriller.webp',
    fallbackGradient: 'linear-gradient(180deg, #755b12 0%, #2b2109 60%, #0e0e11 100%)',
    keywords: ['thriller', 'mystery', 'misteri', 'suspense'],
    offsetClass: 'strip-pos-3',
    accent: '#eab308',
  },
  {
    id: 'scifi',
    label: 'Sci-Fi\n&\nFantasy',
    shortLabel: 'Sci-Fi & Fantasy',
    image: '/posters/scifi.webp',
    fallbackGradient: 'linear-gradient(180deg, #4b5563 0%, #1e242c 58%, #0e0e11 100%)',
    keywords: ['sci-fi', 'scifi', 'fantasy', 'fantasi', 'fiksi'],
    offsetClass: 'strip-pos-4',
    accent: '#60a5fa',
  },
  {
    id: 'drama',
    label: 'Dramas',
    shortLabel: 'Drama',
    image: '/posters/drama.webp',
    fallbackGradient: 'linear-gradient(180deg, #3b3532 0%, #1a1b20 55%, #0e0e11 100%)',
    keywords: ['drama', 'romance', 'romansa', 'keluarga', 'komedi', 'comedy'],
    offsetClass: 'strip-pos-5',
    defaultExpanded: true,
    accent: '#cbd5e1',
  },
  {
    id: 'crime',
    label: 'Crime',
    shortLabel: 'Crime',
    image: '/posters/crime.webp',
    fallbackGradient: 'linear-gradient(180deg, #5e1318 0%, #220a0d 60%, #0e0e11 100%)',
    keywords: ['crime', 'kriminal', 'heist', 'detektif'],
    offsetClass: 'strip-pos-6',
    accent: '#ef4444',
  },
  {
    id: 'horror',
    label: 'Horror',
    shortLabel: 'Horror',
    image: '/posters/horror.webp',
    fallbackGradient: 'linear-gradient(180deg, #27272c 0%, #131317 60%, #0a0a0d 100%)',
    keywords: ['horror', 'horor'],
    offsetClass: 'strip-pos-7',
    accent: '#a1a1aa',
  },
  {
    id: 'history',
    label: 'History',
    shortLabel: 'History',
    image: '/posters/history.webp',
    fallbackGradient: 'linear-gradient(180deg, #42332a 0%, #1d1715 60%, #0e0e11 100%)',
    keywords: ['history', 'sejarah', 'biografi', 'biography', 'documenter', 'dokumenter'],
    offsetClass: 'strip-pos-8',
    accent: '#c28b5b',
  },
];

// Mencocokkan string genre film dari API ke salah satu strip genre
export function cocokStripGenre(movieGenre, strip) {
  if (!movieGenre) return false;
  const g = String(movieGenre).toLowerCase();
  return strip.keywords.some((kw) => g.includes(kw));
}

// Mengambil poster genre yang paling sesuai untuk satu film
export function getPosterUntukFilm(movie) {
  const match = GENRE_STRIPS.find((s) => cocokStripGenre(movie?.genre, s));
  return match || GENRE_STRIPS[4]; // fallback Drama
}

// Format durasi menit -> "2j 05m"
export function formatDurasi(menit) {
  const n = Number(menit) || 0;
  const jam = Math.floor(n / 60);
  const sisa = n % 60;
  if (jam === 0) return `${sisa}m`;
  return `${jam}j ${String(sisa).padStart(2, '0')}m`;
}

// Ringkasan sinematik dinamis dari metadata film API
export function deskripsiFilm(movie) {
  if (!movie) return '';
  const sutradara = movie.sutradara ? `disutradarai oleh ${movie.sutradara}` : 'karya layar lebar pilihan';
  const pemeranUtama =
    Array.isArray(movie.pemeran) && movie.pemeran.length > 0
      ? `dibintangi ${movie.pemeran
          .slice(0, 2)
          .map((p) => (p.peran ? `${p.nama} sebagai ${p.peran}` : p.nama))
          .join(' dan ')}`
      : 'dengan jajaran pemeran berbakat';
  const lokasi = movie.cinema
    ? `Kini tayang di ${movie.cinema.nama} (${movie.cinema.lokasi}).`
    : 'Tersedia di jaringan bioskop pilihan.';
  return `Film bergenre ${movie.genre} berdurasi ${movie.durasiMenit} menit (${movie.ratingUsia}), ${sutradara} serta ${pemeranUtama}. ${lokasi}`;
}

// Skor visual deterministik (7.1 - 9.4) dari metadata film untuk estetika kartu katalog
export function skorFilm(movie) {
  const seed = String(movie?.judul || '')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), Number(movie?.durasiMenit) || 90);
  return (7.2 + (seed % 21) / 10).toFixed(1);
}
