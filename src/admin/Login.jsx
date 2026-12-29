import { useState } from 'react';
import Logo from '../components/Logo';
import { errorText, supabase } from './supabase';

export default function Login() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    // On success the session changes and AdminApp shows the panel.
    const { error: failure } = await supabase.auth.signInWithPassword({ email, password });
    if (failure) {
      setError(failure.code === 'invalid_credentials' ? 'Email atau password salah.' : errorText(failure));
      setBusy(false);
    }
  };

  return (
    <main className="login-page">
      <div className="shell">
        <form className="login" onSubmit={submit}>
          <Logo href="index.html" />
          <div>
            <h1>Masuk ke admin</h1>
            <p>Kelola jadwal kerja, klien, dan kontak RTSPROJECTS.</p>
          </div>
          <label>
            <span>Email</span>
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? 'Memproses…' : 'Masuk'}
          </button>
        </form>
        <div className="login-art">
          <p>Semua pekerjaan studio, dalam satu kalender.</p>
          <div className="login-bars" aria-hidden="true">
            <span className="done" />
            <span className="in_progress" />
            <span className="planned" />
            <span className="in_progress" />
            <span className="planned" />
          </div>
        </div>
      </div>
    </main>
  );
}
