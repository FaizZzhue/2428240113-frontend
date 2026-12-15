import { useEffect, useRef, useState } from 'react';
import ErrorBox from './ErrorBox.jsx';
import SelectField from './SelectField.jsx';

const RATING_OPTIONS = ['SU', '13+', '17+', '21+'];

// Data dari backend -> nilai formulir (termasuk state bersarang `pemeranUtama`)
function keForm(movie) {
  const pemeranPertama = Array.isArray(movie?.pemeran) ? movie.pemeran[0] : null;
  const cinemaId =
    movie?.cinema && typeof movie.cinema === 'object' ? movie.cinema._id : movie?.cinema;

  return {
    judul: movie?.judul ?? '',
    genre: movie?.genre ?? '',
    durasiMenit: movie?.durasiMenit !== undefined ? String(movie.durasiMenit) : '',
    ratingUsia: movie?.ratingUsia ?? '13+',
    sutradara: movie?.sutradara ?? '',
    cinemaId: cinemaId ?? '',
    pemeranUtama: {
      nama: pemeranPertama?.nama ?? '',
      peran: pemeranPertama?.peran ?? '',
    },
  };
}

// Nilai formulir -> body POST/PUT /movies sesuai schema backend Tugas 3
function keBody(values, existingMovie) {
  const pemeranLain = Array.isArray(existingMovie?.pemeran)
    ? existingMovie.pemeran.slice(1)
    : [];
  const pemeran = [];

  if (values.pemeranUtama.nama.trim()) {
    pemeran.push({
      nama: values.pemeranUtama.nama.trim(),
      peran: values.pemeranUtama.peran.trim() || 'Pemeran',
    });
  }
  pemeran.push(...pemeranLain);

  return {
    judul: values.judul.trim(),
    genre: values.genre.trim(),
    durasiMenit: Number(values.durasiMenit),
    ratingUsia: values.ratingUsia,
    sutradara: values.sutradara.trim(),
    cinemaId: values.cinemaId,
    pemeran,
  };
}

// Validasi sisi klien untuk form data film
function validasiFilm(v) {
  const errs = {};

  if (!v.judul.trim()) {
    errs.judul = 'Judul film wajib diisi.';
  } else if (v.judul.trim().length < 2) {
    errs.judul = 'Judul film minimal 2 karakter.';
  }

  if (!v.genre.trim()) {
    errs.genre = 'Genre wajib diisi.';
  }

  const durasi = Number(v.durasiMenit);
  if (v.durasiMenit === '' || v.durasiMenit === null) {
    errs.durasiMenit = 'Durasi film wajib diisi.';
  } else if (!Number.isInteger(durasi) || durasi < 1 || durasi > 600) {
    errs.durasiMenit = 'Durasi harus berupa bilangan bulat antara 1 sampai 600 menit.';
  }

  if (!RATING_OPTIONS.includes(v.ratingUsia)) {
    errs.ratingUsia = 'Rating usia harus SU, 13+, 17+, atau 21+.';
  }

  if (!v.cinemaId) {
    errs.cinemaId = 'Bioskop wajib dipilih.';
  }

  // Validasi state bersarang: bila peran diisi, nama pemeran utama wajib diisi
  if (v.pemeranUtama.peran.trim() && !v.pemeranUtama.nama.trim()) {
    errs['pemeranUtama.nama'] = 'Nama pemeran wajib diisi jika peran diisi.';
  }

  return errs;
}

export default function MovieFormDialog({ movie, onSubmit, onClose }) {
  const ref = useRef(null);
  const [values, setValues] = useState(() => keForm(movie));
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    dlg.showModal();
    return () => dlg.close();
  }, []);

  const ubah = (name, val) => {
    setValues((s) => ({ ...s, [name]: val }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  // Update state bersarang `pemeranUtama.{key}` secara immutable
  const ubahPemeran = (key, val) => {
    setValues((s) => ({
      ...s,
      pemeranUtama: { ...s.pemeranUtama, [key]: val },
    }));
    setFieldErrors((prev) => {
      if (!prev['pemeranUtama.nama']) return prev;
      const next = { ...prev };
      delete next['pemeranUtama.nama'];
      return next;
    });
  };

  const kirim = async (e) => {
    e.preventDefault();
    setApiError(null);

    const errs = validasiFilm(values);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      await onSubmit(keBody(values, movie));
    } catch (err) {
      setApiError(err);
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      style={{ width: 'min(520px, calc(100vw - 32px))' }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <form onSubmit={kirim} noValidate>
        <h2>{movie ? 'Ubah Film' : 'Tambah Film'}</h2>
        <ErrorBox error={apiError} />

        <label className="field" htmlFor="judul">
          <span>
            Judul Film <i className="wajib">*</i>
          </span>
          <input
            id="judul"
            className={fieldErrors.judul ? 'input-invalid' : undefined}
            value={values.judul}
            placeholder="mis. Jejak Senja"
            onChange={(e) => ubah('judul', e.target.value)}
          />
          {fieldErrors.judul && <small className="field-error">{fieldErrors.judul}</small>}
        </label>

        <div className="baris-dua">
          <label className="field" htmlFor="genre">
            <span>
              Genre <i className="wajib">*</i>
            </span>
            <input
              id="genre"
              className={fieldErrors.genre ? 'input-invalid' : undefined}
              value={values.genre}
              placeholder="mis. Drama"
              onChange={(e) => ubah('genre', e.target.value)}
            />
            {fieldErrors.genre && <small className="field-error">{fieldErrors.genre}</small>}
          </label>

          <label className="field" htmlFor="durasiMenit">
            <span>
              Durasi (menit) <i className="wajib">*</i>
            </span>
            <input
              id="durasiMenit"
              type="number"
              inputMode="numeric"
              min="1"
              max="600"
              className={fieldErrors.durasiMenit ? 'input-invalid' : undefined}
              value={values.durasiMenit}
              placeholder="mis. 120"
              onChange={(e) => ubah('durasiMenit', e.target.value)}
            />
            {fieldErrors.durasiMenit && (
              <small className="field-error">{fieldErrors.durasiMenit}</small>
            )}
          </label>
        </div>

        <div className="baris-dua">
          <label className="field" htmlFor="ratingUsia">
            <span>
              Rating Usia <i className="wajib">*</i>
            </span>
            <select
              id="ratingUsia"
              className={fieldErrors.ratingUsia ? 'input-invalid' : undefined}
              value={values.ratingUsia}
              onChange={(e) => ubah('ratingUsia', e.target.value)}
            >
              {RATING_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {fieldErrors.ratingUsia && (
              <small className="field-error">{fieldErrors.ratingUsia}</small>
            )}
          </label>

          <label className="field" htmlFor="sutradara">
            <span>Sutradara</span>
            <input
              id="sutradara"
              value={values.sutradara}
              placeholder="mis. Arif Wibowo"
              onChange={(e) => ubah('sutradara', e.target.value)}
            />
          </label>
        </div>

        <label className="field" htmlFor="cinemaId">
          <span>
            Bioskop <i className="wajib">*</i>
          </span>
          <SelectField
            id="cinemaId"
            optionsFrom="/cinemas"
            optionLabel={(c) => `${c.nama} (${c.lokasi})`}
            value={values.cinemaId}
            required
            invalid={!!fieldErrors.cinemaId}
            onChange={(v) => ubah('cinemaId', v)}
          />
          {fieldErrors.cinemaId && <small className="field-error">{fieldErrors.cinemaId}</small>}
        </label>

        <fieldset className="fieldset-grup">
          <legend>Pemeran Utama (State Bersarang: pemeranUtama.nama &amp; pemeranUtama.peran)</legend>
          <div className="baris-dua">
            <label className="field" htmlFor="pemeranNama">
              <span>Nama Pemeran</span>
              <input
                id="pemeranNama"
                className={fieldErrors['pemeranUtama.nama'] ? 'input-invalid' : undefined}
                value={values.pemeranUtama.nama}
                placeholder="mis. Nadia Putri"
                onChange={(e) => ubahPemeran('nama', e.target.value)}
              />
              {fieldErrors['pemeranUtama.nama'] && (
                <small className="field-error">{fieldErrors['pemeranUtama.nama']}</small>
              )}
            </label>

            <label className="field" htmlFor="pemeranPeran">
              <span>Peran</span>
              <input
                id="pemeranPeran"
                value={values.pemeranUtama.peran}
                placeholder="mis. Alya"
                onChange={(e) => ubahPemeran('peran', e.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <div className="aksi-dialog">
          <button type="button" className="btn tipis" onClick={onClose} disabled={saving}>
            Batal
          </button>
          <button type="submit" className="btn utama" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
