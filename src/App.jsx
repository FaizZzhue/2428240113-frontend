import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import MoviesPage from './pages/MoviesPage.jsx';
import CinemasPage from './pages/CinemasPage.jsx';
import AboutPage from './pages/AboutPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/movies" replace />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/cinemas" element={<CinemasPage />} />
        <Route path="/tentang" element={<AboutPage />} />
        <Route path="*" element={<p className="kosong">Halaman tidak ditemukan.</p>} />
      </Route>
    </Routes>
  );
}
