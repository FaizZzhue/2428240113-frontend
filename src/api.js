// Pembungkus fetch untuk semua panggilan ke backend Express (API Tugas 3).
// Menggunakan VITE_API_URL dari .env, atau fallback ke '/api' (proxy Vite).
const BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export async function api(path, { method = 'GET', body, headers: extraHeaders } = {}) {
  const headers = { ...extraHeaders };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch hanya gagal bila server tidak bisa dihubungi sama sekali
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend Tugas 3 berjalan di localhost:3000.');
  }

  // 204 No Content tidak memiliki body
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.message || `Terjadi kesalahan (HTTP ${res.status})`,
      data?.detail
    );
  }
  return data;
}
