import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import WajibLogin from './components/WajibLogin.jsx';
import MoviesPage from './pages/MoviesPage.jsx';
import CinemasPage from './pages/CinemasPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/movies" replace />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/cinemas" element={<CinemasPage />} />
        <Route path="/tentang" element={<AboutPage />} />
        <Route
          path="/profil"
          element={
            <WajibLogin>
              <ProfilePage />
            </WajibLogin>
          }
        />
        <Route path="*" element={<p className="kosong">Halaman tidak ditemukan.</p>} />
      </Route>
    </Routes>
  );
}
