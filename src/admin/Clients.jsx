import { useEffect, useState } from 'react';
import ClientLogo from '../components/home/ClientLogo';
import ClientForm from './ClientForm';
import { removeLogo } from './logos';
import { errorText, run, runChange, supabase } from './supabase';

const fetchClients = async () =>
  (await run(supabase.from('clients').select('*').order('sort_order').order('id'))).data;

export default function Clients() {
  const [clients, setClients] = useState(null);
  const [editing, setEditing] = useState(null); // a client, or {} for a new one
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClients().then(setClients, (failure) => setError(errorText(failure)));
  }, []);

  const attempt = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
      setClients(await fetchClients());
    } catch (failure) {
      setError(errorText(failure));
    }
    setBusy(false);
  };

  const move = (index, step) => {
    const ids = clients.map(({ id }) => id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    attempt(() => run(supabase.rpc('reorder_clients', { ids })));
  };

  const remove = (client) => {
    if (!window.confirm(`Hapus ${client.name} beserta portofolionya? Data tidak bisa dikembalikan.`)) return;
    attempt(async () => {
      await runChange(supabase.from('clients').delete().eq('id', client.id));
      await removeLogo(client.image);
    });
  };

  if (editing) {
    return (
      <ClientForm
        client={editing}
        nextOrder={Math.max(0, ...clients.map(({ sort_order }) => sort_order)) + 1}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          attempt(() => {});
        }}
      />
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Klien & Portofolio</h1>
          <p>Urutan di sini sama dengan urutan logo di website.</p>
        </div>
        <button type="button" className="button primary" disabled={!clients} onClick={() => setEditing({})}>
          <i className="fas fa-plus" /> Tambah klien
        </button>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {!clients && !error && <p>Memuat…</p>}
      {clients?.length === 0 && <p className="card">Belum ada klien.</p>}
      <ul className="clients">
        {clients?.map((client, index) => (
          <li key={client.id} className="card client">
            <ClientLogo client={{ ...client, darkLogo: client.dark_logo }} />
            <div>
              <h2>{client.name}</h2>
              <small>
                {[client.work, `${client.projects.reduce((sum, { items }) => sum + items.length, 0)} proyek`]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            </div>
            <div className="client-actions">
              <button
                type="button"
                className="icon-button"
                aria-label={`Majukan ${client.name}`}
                disabled={busy || index === 0}
                onClick={() => move(index, -1)}
              >
                <i className="fas fa-arrow-left" />
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={`Mundurkan ${client.name}`}
                disabled={busy || index === clients.length - 1}
                onClick={() => move(index, 1)}
              >
                <i className="fas fa-arrow-right" />
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={`Ubah ${client.name}`}
                disabled={busy}
                onClick={() => setEditing(client)}
              >
                <i className="fas fa-pen" />
              </button>
              <button
                type="button"
                className="icon-button danger"
                aria-label={`Hapus ${client.name}`}
                disabled={busy}
                onClick={() => remove(client)}
              >
                <i className="fas fa-trash" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
