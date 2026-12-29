import { useEffect, useState } from 'react';
import { SOCIALS } from '../data/contact';
import SaveForm, { invalid } from './SaveForm';
import { errorText, run, runChange, supabase } from './supabase';

/** "0856-9338-1217" or "+62 856…" -> "62856…", the form wa.me needs. */
const toWhatsappNumber = (text) => text.replace(/\D/g, '').replace(/^0/, '62');

async function saveContact(fields) {
  const whatsapp_number = toWhatsappNumber(fields.whatsapp_number);
  if (!/^[1-9]\d{7,14}$/.test(whatsapp_number)) throw invalid('Nomor WhatsApp tidak valid. Contoh: 6285693381217.');
  const row = { whatsapp_number };
  for (const { name, field } of SOCIALS) {
    row[field] = fields[field].trim();
    if (row[field] && !row[field].startsWith('https://')) throw invalid(`Link ${name} harus diawali https://`);
  }
  await runChange(supabase.from('site_settings').update(row).eq('id', 1));
  return 'Tersimpan. Website sudah memakai data baru.';
}

/** How visitors reach RTSPROJECTS; shown on the public site. */
export default function Contact() {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    run(supabase.from('site_settings').select('*').single()).then(
      ({ data }) => setSettings(data),
      (failure) => setError(errorText(failure)),
    );
  }, []);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Kontak</h1>
          <p>Kontak RTSPROJECTS yang dilihat pengunjung di website.</p>
        </div>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {!settings && !error && <p>Memuat…</p>}
      {settings && (
        <SaveForm
          title="WhatsApp & media sosial"
          note="Pesan dari form kontak dan chatbot masuk ke nomor WhatsApp ini."
          button="Simpan kontak"
          onSave={saveContact}
        >
          <label>
            <span><i className="fab fa-whatsapp" /> Nomor WhatsApp</span>
            <input name="whatsapp_number" inputMode="tel" defaultValue={settings.whatsapp_number} required />
          </label>
          <div className="columns">
            {SOCIALS.map(({ name, icon, field }) => (
              <label key={field}>
                <span><i className={`fab ${icon}`} /> {name}</span>
                <input name={field} type="url" placeholder="https://" defaultValue={settings[field]} />
              </label>
            ))}
          </div>
          <small>Ikon media sosial yang link-nya kosong tidak tampil di website.</small>
        </SaveForm>
      )}
    </div>
  );
}
