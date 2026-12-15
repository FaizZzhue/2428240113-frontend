import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../auth.jsx';

// Pembungkus rute yang mewajibkan pengguna sudah login (JWT valid)
export default function WajibLogin({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="kosong">Memeriksa sesi login…</p>;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
