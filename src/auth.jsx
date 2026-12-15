import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setOnUnauthorized, tokenStore } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const muatProfil = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      return;
    }
    try {
      const profil = await api('/auth/me');
      setUser(profil?.data ?? profil);
    } catch {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    setOnUnauthorized(logout);
    muatProfil().finally(() => setLoading(false));
  }, [logout, muatProfil]);

  const login = async (username, password) => {
    const res = await api('/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    const token = res?.token ?? res?.data?.token;
    if (!token) {
      throw new Error('Respons login tidak menyertakan token JWT.');
    }
    tokenStore.set(token);
    await muatProfil();
  };

  const register = async (payload) => {
    await api('/auth/register', { method: 'POST', body: payload });
    await login(payload.username, payload.password);
  };

  // Mengecek apakah pengguna saat ini memiliki salah satu peran yang diminta
  const punyaRole = (...roles) => !!user && roles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, punyaRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
