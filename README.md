# 2428240113-frontend

Proyek frontend React + Vite untuk mengonsumsi RESTful API Tugas 3 (**Topik 9: Bioskop - Film**).

- **Nama:** Achmad Faiz Yudha Ramadhan
- **NIM:** 2428240113
- **Repo Backend (Tugas 3):** https://github.com/FaizZzhue/tugas1-restful-2428240113

## Struktur Proyek

```text
2428240113-frontend/
├── index.html
├── vite.config.js          # Konfigurasi port 5173 & proxy /api -> backend
├── .env.example            # Template variabel lingkungan Vite
├── .gitignore              # Mengabaikan node_modules, dist, dan .env
├── package.json
└── src/
    ├── main.jsx            # Entry point + BrowserRouter
    ├── App.jsx             # Definisi rute (Routes & Route)
    ├── index.css           # Gaya tampilan (light & dark mode)
    ├── api.js              # Pembungkus fetch dengan VITE_API_URL & ApiError
    ├── useApi.js           # Custom hook untuk loading, error, data, dan reload
    ├── components/
    │   ├── Layout.jsx      # Kerangka topbar, navigasi NavLink, dan Outlet
    │   └── ErrorBox.jsx    # Komponen penampil pesan error API
    └── pages/
        ├── MoviesPage.jsx  # Menampilkan data GET /movies
        ├── CinemasPage.jsx # Menampilkan data GET /cinemas
        └── AboutPage.jsx   # Menampilkan informasi API GET /
```

## Prasyarat

1. Pastikan backend Tugas 3 berjalan di `http://localhost:3000` dengan `.env` memuat:
   ```ini
   PORT=3000
   CORS_ORIGIN=http://localhost:5173
   ```
2. Pastikan MongoDB berjalan dan data contoh sudah terisi (`npm run seed` di repo backend).

## Cara Menjalankan

```bash
npm install
cp .env.example .env
npm run dev
```

Buka browser di `http://localhost:5173`.

## Build Produksi

```bash
npm run build
npm run preview
```
