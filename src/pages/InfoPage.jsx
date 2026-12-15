import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '../useApi.js';

const PANDUAN_RATING = [
  {
    kode: 'SU',
    judul: 'Semua Umur',
    warna: '#22c55e',
    deskripsi: 'Aman dan direkomendasikan untuk seluruh kalangan usia, termasuk anak-anak dan keluarga.',
  },
  {
    kode: '13+',
    judul: 'Remaja 13 Tahun ke Atas',
    warna: '#3b82f6',
    deskripsi: 'Diperuntukkan bagi penonton berusia 13 tahun ke atas; penonton lebih muda disarankan didampingi orang tua.',
  },
  {
    kode: '17+',
    judul: 'Dewasa 17 Tahun ke Atas',
    warna: '#f59e0b',
    deskripsi: 'Memuat tema intens, ketegangan, atau konflik dewasa yang hanya sesuai untuk usia minimal 17 tahun.',
  },
  {
    kode: '21+',
    judul: 'Dewasa 21 Tahun ke Atas',
    warna: '#e50914',
    deskripsi: 'Khusus penonton dewasa berusia 21 tahun ke atas dengan tema matang dan penyajian sinematik mendalam.',
  },
];

const PENGALAMAN_STUDIO = [
  {
    nama: 'IMAX',
    tagline: 'Layar Raksasa & Resolusi Kristal',
    deskripsi: 'Proyeksi beresolusi tinggi dengan rasio layar penuh yang membawa Anda masuk ke dalam adegan film.',
  },
  {
    nama: 'Dolby Atmos',
    tagline: 'Audio Imersif 360 Derajat',
    deskripsi: 'Sistem tata suara berbasis objek dari segala arah untuk sensasi sinematik yang realistis.',
  },
  {
    nama: 'Premiere',
    tagline: 'Kenyamanan Kursi Recliner & Lounge',
    deskripsi: 'Studio eksklusif dengan kursi kulit elektrik, selimut hangat, serta layanan pemesanan makanan langsung.',
  },
  {
    nama: 'Deluxe',
    tagline: 'Kualitas Optimal Setiap Hari',
    deskripsi: 'Studio modern dengan jarak pandang ergonomis dan kualitas proyeksi digital tajam.',
  },
  {
    nama: 'Sweetbox',
    tagline: 'Kursi Ganda Nyaman',
    deskripsi: 'Ruang duduk lebih lega khusus pasangan atau keluarga dengan privasi tambahan di baris belakang.',
  },
  {
    nama: '3D Studio',
    tagline: 'Visual Tiga Dimensi Hidup',
    deskripsi: 'Dilengkapi kacamata 3D terpolarisasi ringan untuk pengalaman visual mendalam pada film aksi dan animasi.',
  },
];

const HARGA_TIKET = [
  { studio: 'Regular 2D', seninKamis: 'Rp 35.000', jumat: 'Rp 40.000', weekend: 'Rp 50.000' },
  { studio: 'Deluxe / Dolby Atmos', seninKamis: 'Rp 45.000', jumat: 'Rp 55.000', weekend: 'Rp 65.000' },
  { studio: '3D Studio / Sweetbox', seninKamis: 'Rp 50.000', jumat: 'Rp 60.000', weekend: 'Rp 70.000' },
  { studio: 'IMAX', seninKamis: 'Rp 65.000', jumat: 'Rp 75.000', weekend: 'Rp 85.000' },
  { studio: 'Premiere', seninKamis: 'Rp 80.000', jumat: 'Rp 100.000', weekend: 'Rp 125.000' },
];

const FAQ_LIST = [
  {
    q: 'Jam berapa bioskop mulai beroperasi setiap harinya?',
    a: 'Seluruh jaringan bioskop di Palembang buka setiap hari pukul 11.00 WIB hingga pemutaran terakhir sekitar pukul 22.00 WIB (khusus Jumat–Minggu tersedia jadwal Midnight pada film pilihan).',
  },
  {
    q: 'Bagaimana cara melihat film yang tayang di bioskop tertentu?',
    a: 'Anda dapat membuka halaman Bioskop lalu memilih tautan "Lihat film yang tayang", atau langsung menggunakan dropdown filter Bioskop di halaman Film.',
  },
  {
    q: 'Apakah saya bisa menyimpan daftar film yang ingin ditonton?',
    a: 'Ya! Klik tombol "+ ADD LIST" pada hero atau tombol "+" pada poster film mana pun untuk menambahkannya ke tab My List Anda.',
  },
  {
    q: 'Bagaimana cara mengelola data film dan bioskop (Tambah / Ubah / Hapus)?',
    a: 'Masuk terlebih dahulu melalui menu Masuk di pojok kanan atas. Akun ber-role user dapat menambah dan mengubah data, sedangkan penghapusan data khusus untuk role admin.',
  },
];

export default function InfoPage() {
  const moviesApi = useApi('/movies?limit=50');
  const cinemasApi = useApi('/cinemas');
  const [openFaq, setOpenFaq] = useState(0);

  const semuaFilm = useMemo(() => moviesApi.data?.data ?? [], [moviesApi.data]);
  const semuaBioskop = useMemo(() => cinemasApi.data?.data ?? [], [cinemasApi.data]);

  const countRating = useMemo(() => {
    const map = {};
    for (const m of semuaFilm) {
      map[m.ratingUsia] = (map[m.ratingUsia] || 0) + 1;
    }
    return map;
  }, [semuaFilm]);

  const bioskopPerFasilitas = useMemo(() => {
    const map = {};
    for (const st of PENGALAMAN_STUDIO) {
      map[st.nama] = semuaBioskop
        .filter(
          (c) =>
            Array.isArray(c.fasilitas) &&
            c.fasilitas.some((f) => f.toLowerCase() === st.nama.toLowerCase())
        )
        .map((c) => c.nama);
    }
    return map;
  }, [semuaBioskop]);

  return (
    <div className="home-stack">
      <div className="judul-halaman" style={{ marginBottom: 4 }}>
        <div>
          <div className="eyebrow">Pusat Informasi Pengunjung</div>
          <h1>Informasi Bioskop &amp; Layanan</h1>
        </div>
        <div className="akun">
          <Link to="/movies" className="btn utama">
            Lihat Daftar Film
          </Link>
          <Link to="/cinemas" className="btn tipis">
            Lokasi Bioskop
          </Link>
        </div>
      </div>

      {/* 1. Panduan Klasifikasi Rating Usia (terhubung live count API) */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Klasifikasi Penonton</div>
            <h2 className="home-section-title">Panduan Rating Usia</h2>
          </div>
        </div>

        <div className="rating-guide-grid">
          {PANDUAN_RATING.map((r) => (
            <div key={r.kode} className="rating-guide-card">
              <div className="rating-guide-head">
                <span
                  className="rating-code-pill"
                  style={{ borderColor: r.warna, color: r.warna }}
                >
                  {r.kode}
                </span>
                <span className="badge mono">{countRating[r.kode] || 0} film aktif</span>
              </div>
              <h3>{r.judul}</h3>
              <p>{r.deskripsi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Pengalaman Studio & Lokasi Tersedia (terhubung live data /cinemas) */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Teknologi &amp; Kenyamanan</div>
            <h2 className="home-section-title">Studio &amp; Fasilitas Tersedia</h2>
          </div>
        </div>

        <div className="info-highlights-grid">
          {PENGALAMAN_STUDIO.map((st) => {
            const lokasi = bioskopPerFasilitas[st.nama] || [];
            return (
              <div key={st.nama} className="info-highlight-card static">
                <span className="info-highlight-tag">{st.tagline}</span>
                <h3>{st.nama}</h3>
                <p>{st.deskripsi}</p>
                <div className="studio-avail">
                  <span className="detail-fact-label">Tersedia di:</span>
                  {lokasi.length > 0 ? (
                    <div className="daftar-badge" style={{ marginTop: 4 }}>
                      {lokasi.map((nama) => (
                        <span key={nama} className="badge">
                          {nama}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="redup" style={{ fontSize: '0.78rem' }}>
                      Segera hadir di cabang pilihan
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Estimasi Harga Tiket */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Tarif &amp; Operasional</div>
            <h2 className="home-section-title">Estimasi Harga Tiket Palembang</h2>
          </div>
        </div>

        <div className="kartu tabel-wrap">
          <table>
            <thead>
              <tr>
                <th>Tipe Studio</th>
                <th>Senin – Kamis</th>
                <th>Jumat</th>
                <th>Sabtu – Minggu / Libur</th>
              </tr>
            </thead>
            <tbody>
              {HARGA_TIKET.map((row) => (
                <tr key={row.studio}>
                  <td>
                    <b>{row.studio}</b>
                  </td>
                  <td className="mono">{row.seninKamis}</td>
                  <td className="mono">{row.jumat}</td>
                  <td className="mono">{row.weekend}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. FAQ Interaktif (Accordion) */}
      <section className="home-section">
        <div className="home-section-head">
          <div>
            <div className="eyebrow">Bantuan</div>
            <h2 className="home-section-title">Pertanyaan yang Sering Diajukan</h2>
          </div>
        </div>

        <div className="faq-list">
          {FAQ_LIST.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <p className="faq-answer">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
