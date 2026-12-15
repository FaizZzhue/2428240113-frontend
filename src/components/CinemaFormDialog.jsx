import { useEffect, useRef, useState } from 'react';
import ErrorBox from './ErrorBox.jsx';

// Data dari backend -> nilai formulir dengan state bersarang `alamat: { jalan, kota }`
function keForm(cinema) {
  return {
    nama: cinema?.nama ?? '',
    alamat: {
      jalan: cinema?.alamat ?? '',
      kota: cinema?.lokasi ?? '',
    },
    fasilitas: Array.isArray(cinema?.fasilitas) ? cinema.fasilitas.join(', ') : '',
  };
}

// Nilai formulir -> body POST/PUT /cinemas sesuai schema backend Tugas 3
function keBody(values) {
  const fasilitas = values.fasilitas
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);

  return {
    nama: values.nama.trim(),
    alamat: values.alamat.jalan.trim(),
    lokasi: values.alamat.kota.trim(),
    fasilitas,
  };
}

// Validasi sisi klien untuk form data bioskop (termasuk alamat.jalan & alamat.kota)
function validasiBioskop(v) {
  const errs = {};

  if (!v.nama.trim()) {
    errs.nama = 'Nama bioskop wajib diisi.';
  } else if (v.nama.trim().length < 3) {
    errs.nama = 'Nama bioskop minimal 3 karakter.';
  }

  if (!v.alamat.jalan.trim()) {
    errs['alamat.jalan'] = 'Alamat jalan wajib diisi.';
  } else if (v.alamat.jalan.trim().length < 5) {
    errs['alamat.jalan'] = 'Alamat jalan minimal 5 karakter.';
  }

  if (!v.alamat.kota.trim()) {
    errs['alamat.kota'] = 'Kota wajib diisi.';
  } else if (v.alamat.kota.trim().length < 2) {
    errs['alamat.kota'] = 'Nama kota minimal 2 karakter.';
  }

  return errs;
}

export default function CinemaFormDialog({ cinema, onSubmit, onClose }) {
  const ref = useRef(null);
  const [values, setValues] = useState(() => keForm(cinema));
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

  // Update state bersarang `alamat.{key}` secara immutable
  const ubahAlamat = (key, val) => {
    const errorKey = `alamat.${key}`;
    setValues((s) => ({
      ...s,
      alamat: { ...s.alamat, [key]: val },
    }));
    setFieldErrors((prev) => {
      if (!prev[errorKey]) return prev;
      const next = { ...prev };
      delete next[errorKey];
      return next;
    });
  };

  const kirim = async (e) => {
    e.preventDefault();
    setApiError(null);

    const errs = validasiBioskop(values);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      await onSubmit(keBody(values));
    } catch (err) {
      setApiError(err);
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      style={{ width: 'min(500px, calc(100vw - 32px))' }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <form onSubmit={kirim} noValidate>
        <h2>{cinema ? 'Ubah Bioskop' : 'Tambah Bioskop'}</h2>
        <ErrorBox error={apiError} />

        <label className="field" htmlFor="namaBioskop">
          <span>
            Nama Bioskop <i className="wajib">*</i>
          </span>
          <input
            id="namaBioskop"
            className={fieldErrors.nama ? 'input-invalid' : undefined}
            value={values.nama}
            placeholder="mis. Cinema Palembang Indah Mall"
            onChange={(e) => ubah('nama', e.target.value)}
          />
          {fieldErrors.nama && <small className="field-error">{fieldErrors.nama}</small>}
        </label>

        <fieldset className="fieldset-grup">
          <legend>Alamat Bioskop (State Bersarang: alamat.jalan &amp; alamat.kota)</legend>
          <label className="field" htmlFor="alamatJalan">
            <span>
              Jalan / Alamat Lengkap <i className="wajib">*</i>
            </span>
            <input
              id="alamatJalan"
              className={fieldErrors['alamat.jalan'] ? 'input-invalid' : undefined}
              value={values.alamat.jalan}
              placeholder="mis. Jl. Letkol Iskandar No. 18"
              onChange={(e) => ubahAlamat('jalan', e.target.value)}
            />
            {fieldErrors['alamat.jalan'] && (
              <small className="field-error">{fieldErrors['alamat.jalan']}</small>
            )}
          </label>

          <label className="field" htmlFor="alamatKota">
            <span>
              Kota <i className="wajib">*</i>
            </span>
            <input
              id="alamatKota"
              className={fieldErrors['alamat.kota'] ? 'input-invalid' : undefined}
              value={values.alamat.kota}
              placeholder="mis. Palembang"
              onChange={(e) => ubahAlamat('kota', e.target.value)}
            />
            {fieldErrors['alamat.kota'] && (
              <small className="field-error">{fieldErrors['alamat.kota']}</small>
            )}
          </label>
        </fieldset>

        <label className="field" htmlFor="fasilitas">
          <span>Fasilitas (pisahkan dengan koma)</span>
          <input
            id="fasilitas"
            value={values.fasilitas}
            placeholder="mis. Regular, Deluxe, Snack Bar, Parking"
            onChange={(e) => ubah('fasilitas', e.target.value)}
          />
        </label>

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
