import { useEffect, useRef, useState } from 'react';
import { SERVICES, STATUSES } from './jobInfo';
import { errorText, run, runChange, supabase } from './supabase';

/** Dialog to add or change a job. `job` without an id is a new one. */
export default function JobForm({ job, clientNames, onClose, onSaved }) {
  const dialogRef = useRef(null);
  const [start, setStart] = useState(job.start_date);
  const [end, setEnd] = useState(job.end_date);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const attempt = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
      return;
    }
    onSaved();
  };

  const submit = (event) => {
    event.preventDefault();
    const row = Object.fromEntries(new FormData(event.currentTarget));
    for (const field of ['title', 'client', 'notes']) row[field] = row[field].trim();
    if (!row.title || !row.client) {
      setError('Isi nama pekerjaan dan klien.');
      return;
    }
    const table = supabase.from('jobs');
    attempt(() => (job.id ? runChange(table.update(row).eq('id', job.id)) : run(table.insert(row))));
  };

  const remove = () => {
    if (!window.confirm(`Hapus "${job.title}" dari kalender? Data tidak bisa dikembalikan.`)) return;
    attempt(() => runChange(supabase.from('jobs').delete().eq('id', job.id)));
  };

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="job-title" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="card-head">
          <h2 id="job-title">{job.id ? 'Ubah pekerjaan' : 'Pekerjaan baru'}</h2>
          <button type="button" className="icon-button" aria-label="Tutup" onClick={() => dialogRef.current.close()}>
            <i className="fas fa-xmark" />
          </button>
        </div>
        <label>
          <span>Nama pekerjaan</span>
          <input
            name="title"
            defaultValue={job.title}
            placeholder="Contoh: Editing after movie konser"
            maxLength={200}
            autoComplete="off"
            required
          />
        </label>
        <div className="columns">
          <label>
            <span>Klien</span>
            <input
              name="client"
              list="client-names"
              defaultValue={job.client}
              placeholder="Pilih atau ketik nama"
              maxLength={200}
              autoComplete="off"
              required
            />
            <datalist id="client-names">
              {clientNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </label>
          <label>
            <span>Layanan</span>
            <select name="service" defaultValue={job.service ?? SERVICES[0].id}>
              {SERVICES.map(({ id, label }) => (
                <option key={id} value={id}>{label}</option>
              ))}
              <option value="">Lainnya</option>
            </select>
          </label>
          <label>
            <span>Mulai</span>
            <input
              type="date"
              name="start_date"
              value={start}
              required
              onChange={(event) => {
                setStart(event.target.value);
                if (event.target.value > end) setEnd(event.target.value);
              }}
            />
          </label>
          <label>
            <span>Selesai</span>
            <input
              type="date"
              name="end_date"
              value={end}
              min={start}
              required
              onChange={(event) => setEnd(event.target.value)}
            />
          </label>
        </div>
        <fieldset>
          <legend>Status</legend>
          <div className="status-options">
            {STATUSES.map(({ id, label }) => (
              <label key={id} className={`status-option ${id}`}>
                <input type="radio" name="status" value={id} defaultChecked={id === (job.status ?? 'planned')} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <span>Catatan</span>
          <textarea
            name="notes"
            rows="3"
            defaultValue={job.notes}
            placeholder="Lokasi, kontak, link file, dan lainnya"
            maxLength={5000}
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-end">
          {job.id && (
            <button type="button" className="button danger push" disabled={busy} onClick={remove}>
              <i className="fas fa-trash" /> Hapus
            </button>
          )}
          <button type="button" className="button" onClick={() => dialogRef.current.close()}>Tutup</button>
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
