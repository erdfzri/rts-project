import { useEffect, useRef, useState } from 'react';
import ClientLogo from '../components/home/ClientLogo';
import { LOGO_TYPES, MAX_LOGO_SIZE, removeLogo, uploadLogo } from './logos';
import { errorText, run, runChange, supabase } from './supabase';

const LANGUAGES = [
  { id: 'id', label: 'Indonesia' },
  { id: 'en', label: 'English' },
];

/** Project groups are edited as text, one project per line. */
const toGroups = (projects = []) =>
  projects.map(({ title, items }) => ({ key: crypto.randomUUID(), title, text: items.join('\n') }));

const toProjects = (groups) =>
  groups
    .map(({ title, text }) => ({
      title: title.trim(),
      items: text.split('\n').map((line) => line.trim()).filter(Boolean),
    }))
    .filter(({ title, items }) => title || items.length > 0);

export default function ClientForm({ client, nextOrder, onCancel, onSaved }) {
  const [values, setValues] = useState({
    name: client.name ?? '',
    work: client.work ?? '',
    dark_logo: client.dark_logo ?? false,
    inset: client.inset ?? false,
    description_id: client.description_id ?? '',
    description_en: client.description_en ?? '',
  });
  const [groups, setGroups] = useState(() => toGroups(client.projects));
  const [lang, setLang] = useState('id');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(client.image ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const previewRef = useRef(null);

  // The preview URL of a picked file holds memory until it is released.
  useEffect(() => () => URL.revokeObjectURL(previewRef.current), []);

  const set = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const setGroup = (key, change) =>
    setGroups((current) => current.map((group) => (group.key === key ? { ...group, ...change } : group)));

  const pickFile = (event) => {
    const picked = event.target.files[0];
    event.target.value = '';
    if (!picked) return;
    if (!(picked.type in LOGO_TYPES)) {
      setError('Logo harus berupa file PNG, JPG, atau WebP.');
      return;
    }
    if (picked.size > MAX_LOGO_SIZE) {
      setError('Ukuran logo maksimal 2 MB.');
      return;
    }
    setError('');
    URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(picked);
    setFile(picked);
    setPreview(previewRef.current);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!values.name.trim()) {
      setError('Isi nama klien.');
      return;
    }
    if (!preview) {
      setError('Pilih logo klien dulu.');
      return;
    }
    setBusy(true);
    setError('');
    let uploaded = null;
    try {
      if (file) uploaded = await uploadLogo(file);
      const row = {
        ...values,
        name: values.name.trim(),
        work: values.work.trim(),
        image: uploaded ?? client.image,
        projects: toProjects(groups),
      };
      const table = supabase.from('clients');
      if (client.id) await runChange(table.update(row).eq('id', client.id));
      else await run(table.insert({ ...row, sort_order: nextOrder }));
    } catch (failure) {
      if (uploaded) await removeLogo(uploaded);
      setError(errorText(failure));
      setBusy(false);
      return;
    }
    if (uploaded && client.image) await removeLogo(client.image);
    onSaved();
  };

  return (
    <form className="page form" onSubmit={submit}>
      <h1>{client.id ? `Ubah ${client.name}` : 'Klien baru'}</h1>

      <div className="logo-field">
        {preview ? (
          <ClientLogo client={{ name: 'Pratinjau logo', image: preview, darkLogo: values.dark_logo, inset: values.inset }} />
        ) : (
          <span className="client-logo logo-empty"><i className="fas fa-image" /></span>
        )}
        <div>
          <label className="button file-button">
            {preview ? 'Ganti logo' : 'Pilih logo'}
            <input type="file" accept={Object.keys(LOGO_TYPES).join(',')} onChange={pickFile} />
          </label>
          <small>PNG, JPG, atau WebP, maksimal 2 MB. Paling pas kalau gambarnya persegi.</small>
          <label className="check">
            <input
              type="checkbox"
              checked={values.dark_logo}
              onChange={(event) => set('dark_logo', event.target.checked)}
            />
            Latar belakang hitam
          </label>
          <label className="check">
            <input type="checkbox" checked={values.inset} onChange={(event) => set('inset', event.target.checked)} />
            Beri jarak di tepi, supaya sudut logo tidak terpotong
          </label>
        </div>
      </div>

      <div className="columns">
        <label>
          <span>Nama klien</span>
          <input value={values.name} maxLength={200} required onChange={(event) => set('name', event.target.value)} />
        </label>
        <label>
          <span>Jenis pekerjaan</span>
          <input
            value={values.work}
            placeholder="Contoh: Live Event"
            onChange={(event) => set('work', event.target.value)}
          />
        </label>
      </div>

      <div>
        <div className="tabs" role="group" aria-label="Bahasa deskripsi">
          {LANGUAGES.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === lang} onClick={() => setLang(id)}>
              {label}
            </button>
          ))}
        </div>
        <label>
          <span>Deskripsi ({LANGUAGES.find(({ id }) => id === lang).label})</span>
          <textarea
            rows="3"
            value={values[`description_${lang}`]}
            onChange={(event) => set(`description_${lang}`, event.target.value)}
          />
        </label>
      </div>

      <fieldset>
        <legend>Daftar proyek</legend>
        {groups.map(({ key, title, text }) => (
          <div key={key} className="group">
            <label>
              <span>Judul kelompok</span>
              <input
                value={title}
                placeholder="Contoh: Events"
                required
                onChange={(event) => setGroup(key, { title: event.target.value })}
              />
            </label>
            <label>
              <span>Proyek, satu per baris</span>
              <textarea rows="5" value={text} onChange={(event) => setGroup(key, { text: event.target.value })} />
            </label>
            <button
              type="button"
              className="button danger"
              onClick={() => setGroups((current) => current.filter((group) => group.key !== key))}
            >
              Hapus kelompok
            </button>
          </div>
        ))}
        <button
          type="button"
          className="button"
          onClick={() => setGroups((current) => [...current, { key: crypto.randomUUID(), title: '', text: '' }])}
        >
          <i className="fas fa-plus" /> Tambah kelompok
        </button>
      </fieldset>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-end">
        <button type="button" className="button" disabled={busy} onClick={onCancel}>Batal</button>
        <button type="submit" className="button primary" disabled={busy}>
          {busy ? 'Menyimpan…' : 'Simpan'}
        </button>
      </div>
    </form>
  );
}
