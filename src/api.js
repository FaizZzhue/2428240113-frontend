import axios from 'axios';

// Pembungkus Axios untuk semua panggilan ke backend Express.
// Menggunakan VITE_API_URL dari .env, atau fallback ke '/api' (proxy Vite).
const BASE = import.meta.env.VITE_API_URL || '/api';
const API_KEY = import.meta.env.VITE_API_KEY || '';
const TOKEN_KEY = 'token';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t) => {
    try {
      localStorage.setItem(TOKEN_KEY, t);
    } catch {
      /* abaikan bila localStorage tidak tersedia */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* abaikan */
    }
  },
};

// Dipanggil saat token ditolak server (401: kedaluwarsa / tidak valid)
let onUnauthorized = () => {};
export function setOnUnauthorized(fn) {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

// Instance Axios utama dengan interceptor JWT & error handling terpusat
export const http = axios.create({
  baseURL: BASE,
  headers: {
    Accept: 'application/json',
  },
});

// Request interceptor: sisipkan header Authorization Bearer <token> secara otomatis
http.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Tetap mendukung x-api-key untuk kompatibilitas endpoint tulis backend Tugas 3
  const method = (config.method || 'get').toUpperCase();
  if (method !== 'GET' && API_KEY && !config.headers['x-api-key']) {
    config.headers['x-api-key'] = API_KEY;
  }

  return config;
});

// Response interceptor: tangani 401 (logout otomatis) dan normalkan ke ApiError
http.interceptors.response.use(
  (response) => (response.status === 204 ? null : response.data),
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError(
          0,
          'Tidak dapat terhubung ke server. Pastikan backend berjalan di localhost:3000.'
        )
      );
    }

    const { status, data } = error.response;
    const punyaToken = Boolean(error.config?.headers?.Authorization);
    if (status === 401 && punyaToken) {
      onUnauthorized();
    }

    if ((status === 502 || status === 503 || status === 504) && !data?.message) {
      return Promise.reject(
        new ApiError(
          status,
          `Tidak dapat terhubung ke server backend (HTTP ${status}). Pastikan API Tugas 3 berjalan di localhost:3000.`
        )
      );
    }

    return Promise.reject(
      new ApiError(
        status,
        data?.message || `Terjadi kesalahan (HTTP ${status})`,
        data?.detail
      )
    );
  }
);

export function api(path, { method = 'GET', body, headers, params } = {}) {
  return http.request({
    url: path,
    method,
    data: body,
    headers,
    params,
  });
}

// Menyusun query string dan membuang nilai kosong
export function qs(params) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') s.set(k, v);
  }
  const str = s.toString();
  return str ? `?${str}` : '';
}
