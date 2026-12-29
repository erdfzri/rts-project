import { useEffect, useState } from 'react';
import Logo from '../components/Logo';
import Calendar from './Calendar';
import Clients from './Clients';
import Contact from './Contact';
import Dashboard from './Dashboard';
import Login from './Login';
import Settings from './Settings';
import { errorText, run, supabase } from './supabase';

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-simple', Page: Dashboard },
  {
    id: 'kalender',
    label: 'Kalender Kerja',
    short: 'Kalender',
    icon: 'fa-calendar-days',
    Page: Calendar,
  },
  {
    id: 'klien',
    label: 'Klien',
    icon: 'fa-briefcase',
    Page: Clients,
  },
  { id: 'kontak', label: 'Kontak', icon: 'fa-address-book', Page: Contact },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: 'fa-gear',
    Page: Settings,
  },
];

/** '#kalender/2026-12-29' -> the calendar page, with the day as `param`. */
function readPage() {
  const [id, param = ''] = window.location.hash.slice(1).split('/');
  return { ...(PAGES.find((page) => page.id === id) ?? PAGES[0]), param };
}

function Notice({ children }) {
  return (
    <main className="center">
      <div className="card notice">{children}</div>
    </main>
  );
}

function Panel({ email }) {
  const [page, setPage] = useState(readPage);
  const { Page } = page;

  useEffect(() => {
    const onHashChange = () => setPage(readPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="layout shell">
      <aside className="sidebar">
        <Logo href="#dashboard" />
        <nav aria-label="Menu admin">
          {PAGES.map(({ id, label, short, icon }) => (
            <a key={id} href={`#${id}`} aria-current={id === page.id ? 'page' : undefined}>
              <i className={`fas ${icon}`} />
              <span className="wide-only">{label}</span>
              <span className="narrow-only" aria-hidden="true">{short ?? label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-end">
          <a href="index.html" aria-label="Lihat website" target="_blank" rel="noopener">
            <i className="fas fa-arrow-up-right-from-square" />
            <span className="wide-only">Lihat website</span>
            <span className="narrow-only" aria-hidden="true">Website</span>
          </a>
          <button type="button" title={email} onClick={() => supabase.auth.signOut({ scope: 'local' })}>
            <i className="fas fa-right-from-bracket" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
      <main className="content">
        <Page key={page.param} param={page.param} email={email} />
      </main>
    </div>
  );
}

/** Checks that this account is an admin. The database enforces it as well. */
function AdminOnly({ user }) {
  const [state, setState] = useState({ checking: true });

  useEffect(() => {
    let active = true;
    run(supabase.rpc('is_admin')).then(
      ({ data }) => active && setState({ allowed: data }),
      (error) => active && setState({ error: errorText(error) }),
    );
    return () => {
      active = false;
    };
  }, []);

  if (state.checking) return <Notice>Memuat…</Notice>;
  if (state.allowed) return <Panel email={user.email} />;
  return (
    <Notice>
      <p role="alert">{state.error ?? `Akun ${user.email} belum terdaftar sebagai admin.`}</p>
      <button type="button" className="button" onClick={() => supabase.auth.signOut({ scope: 'local' })}>
        Keluar
      </button>
    </Notice>
  );
}

export default function AdminApp() {
  // undefined while the saved session is being read
  const [session, setSession] = useState();

  useEffect(() => {
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) {
    return (
      <Notice>
        <h1>Supabase belum tersambung</h1>
        <p>
          Isi <code>VITE_SUPABASE_KEY</code> di file <code>.env.local</code>, lalu jalankan ulang{' '}
          <code>npm run dev</code>.
        </p>
      </Notice>
    );
  }
  if (session === undefined) return <Notice>Memuat…</Notice>;
  if (!session) return <Login />;
  return <AdminOnly key={session.user.id} user={session.user} />;
}
