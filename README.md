# 2428240113-frontend

Proyek frontend React + Vite untuk mengonsumsi RESTful API (**Topik 9: Bioskop - Film**).

- **Nama:** Achmad Faiz Yudha Ramadhan
- **NIM:** 2428240113
- **Repo Backend (Tugas 3):** https://github.com/FaizZzhue/tugas1-restful-2428240113

## Fitur per Kuis / Tugas

- **Kuis 2 – Build Tools (Vite):** struktur proyek Vite + React, routing (`react-router`), konfigurasi `.env` & `vite.config.js` (proxy `/api`), dan penampilan data `GET /movies`, `GET /cinemas`, serta `GET /`.
- **Kuis 3 – Form & Validasi:**
  - **Form Register (`/register`):** controlled inputs dengan validasi sisi klien (`username`, `email`, `password`, `konfirmasiPassword`, serta state bersarang `alamat.jalan` dan `alamat.kota`).
  - **Form Data Film (`MovieFormDialog`):** tambah/ubah film (`POST /movies`, `PUT /movies/:id`) dengan validasi sisi klien, relasi bioskop dinamis (`SelectField`), dan state bersarang `pemeranUtama.nama` & `pemeranUtama.peran`.
  - **Form Data Bioskop (`CinemaFormDialog`):** tambah/ubah bioskop (`POST /cinemas`, `PUT /cinemas/:id`) dengan validasi sisi klien dan state bersarang `alamat.jalan` & `alamat.kota`.
- **Tugas 4 – Axios & JWT:**
  - **Axios Client (`src/api.js`):** instance `axios.create` dengan request interceptor (otomatis mengirim header `Authorization: Bearer <token>`) dan response interceptor (logout otomatis saat `401` dan normalisasi ke `ApiError`).
  - **Autentikasi JWT (`src/auth.jsx`, `LoginPage.jsx`):** `AuthProvider` + `useAuth()`, simpan token di `localStorage`, muat profil via `GET /auth/me`, login `POST /auth/login`, register `POST /auth/register`, dan logout.
  - **Halaman Wajib Login (`WajibLogin.jsx`, `/profil`):** rute `/profil` dilindungi `<WajibLogin>` dan mengalihkan tamu ke `/login` sambil menyimpan halaman asal (`location.state.from`).
  - **CRUD Lengkap dengan Hak Akses Peran:** tamu hanya melihat data, `user` & `admin` dapat menambah/mengubah data, dan tombol **Hapus (`DELETE`)** hanya tersedia khusus `admin`.

## Struktur Proyek

```text
2428240113-frontend/
├── index.html
├── vite.config.js               # Konfigurasi port 5173 & proxy /api -> backend
├── .env.example                 # Template variabel lingkungan Vite
├── .gitignore                   # Mengabaikan node_modules, dist, dan .env
├── package.json
└── src/
    ├── main.jsx                 # Entry point + BrowserRouter + AuthProvider
    ├── App.jsx                  # Definisi rute publik & rute terlindungi (WajibLogin)
    ├── index.css                # Gaya tampilan (light & dark mode)
    ├── api.js                   # Instance Axios + interceptors JWT & ApiError
    ├── auth.jsx                 # Context API autentikasi JWT (login/register/logout/punyaRole)
    ├── useApi.js                # Custom hook untuk loading, error, data, dan reload
    ├── components/
    │   ├── Layout.jsx           # Kerangka topbar, navigasi NavLink, status user, dan Outlet
    │   ├── ErrorBox.jsx         # Komponen penampil pesan error API
    │   ├── WajibLogin.jsx       # Route guard untuk halaman yang mewajibkan login
    │   ├── SelectField.jsx      # Komponen <select> dari endpoint backend
    │   ├── MovieFormDialog.jsx  # Modal form film (validasi + state bersarang pemeranUtama)
    │   └── CinemaFormDialog.jsx # Modal form bioskop (validasi + state bersarang alamat.kota)
    └── pages/
        ├── MoviesPage.jsx       # Daftar + CRUD film (hapus khusus admin)
        ├── CinemasPage.jsx      # Daftar + CRUD bioskop (hapus khusus admin)
        ├── LoginPage.jsx        # Form login JWT
        ├── RegisterPage.jsx     # Form register (validasi + state bersarang alamat.kota)
        ├── ProfilePage.jsx      # Halaman wajib login (/profil)
        └── AboutPage.jsx        # Informasi API GET /
```

## Prasyarat

1. Pastikan backend berjalan di `http://localhost:3000` dengan `.env` memuat:
   ```ini
   PORT=3000
   CORS_ORIGIN=http://localhost:5173
   JWT_SECRET=isi-dengan-teks-acak-yang-panjang
   JWT_EXPIRES_IN=1h
   ```
2. Pastikan backend menyediakan endpoint autentikasi JWT (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`) serta MongoDB sudah berjalan dan terisi data (`npm run seed`).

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
