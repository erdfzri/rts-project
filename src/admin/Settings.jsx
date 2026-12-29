import SaveForm, { invalid } from './SaveForm';
import { supabase } from './supabase';

async function savePassword({ password, repeat }, form) {
  if (password !== repeat) throw invalid('Kedua password tidak sama.');
  const { error } = await supabase.auth.updateUser({ password });
  if (error?.code === 'same_password') throw invalid('Password baru harus berbeda dari yang lama.');
  if (error?.code === 'weak_password') throw invalid('Password terlalu lemah. Pakai yang lebih panjang dan bervariasi.');
  if (error?.code === 'reauthentication_needed') throw invalid('Keluar lalu masuk lagi, kemudian ganti password.');
  if (error) throw error;
  form.reset();
  return 'Password sudah diganti.';
}

export default function Settings({ email }) {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Pengaturan</h1>
          <p>Akun untuk masuk ke halaman admin. Tidak tampil di website.</p>
        </div>
      </header>
      <SaveForm
        title="Ganti password"
        note={`Anda masuk sebagai ${email}.`}
        button="Ganti password"
        onSave={savePassword}
      >
        <div className="columns">
          <label>
            <span>Password baru</span>
            <input name="password" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <label>
            <span>Ulangi password baru</span>
            <input name="repeat" type="password" autoComplete="new-password" minLength={8} required />
          </label>
        </div>
      </SaveForm>
    </div>
  );
}
