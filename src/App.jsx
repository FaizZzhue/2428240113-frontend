import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import WajibLogin from './components/WajibLogin.jsx';
import HomePage from './pages/HomePage.jsx';
import MoviesPage from './pages/MoviesPage.jsx';
import MovieDetailPage from './pages/MovieDetailPage.jsx';
import CinemasPage from './pages/CinemasPage.jsx';
import InfoPage from './pages/InfoPage.jsx';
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
        <Route index element={<HomePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/movies/:id" element={<MovieDetailPage />} />
        <Route path="/cinemas" element={<CinemasPage />} />
        <Route path="/informasi" element={<InfoPage />} />
        <Route
          path="/tentang"
          element={
            <WajibLogin>
              <AboutPage />
            </WajibLogin>
          }
        />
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
