import { useApi } from '../useApi.js';

// <select> yang opsinya diambil dari endpoint backend (mis. /cinemas)
export default function SelectField({ id, optionsFrom, optionLabel, value, required, invalid, onChange }) {
  const { data, loading } = useApi(optionsFrom);
  // Backend Tugas 3 mengembalikan { status, total, data: [...] }
  const opsi = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];

  return (
    <select
      id={id}
      className={invalid ? 'input-invalid' : undefined}
      value={value}
      required={required}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">
        {loading ? 'Memuat…' : required ? '— pilih —' : '— tidak ada —'}
      </option>
      {opsi.map((o) => (
        <option key={o._id} value={o._id}>
          {optionLabel(o)}
        </option>
      ))}
    </select>
  );
}
