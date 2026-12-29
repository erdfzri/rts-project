import { useEffect, useState } from 'react';
import JobList from './JobList';
import MiniMonth from './MiniMonth';
import { addDays, addMonths, formatFull, formatWeekday, toDate, today } from './dates';
import { OPEN_STATUSES } from './jobInfo';
import { errorText, run, supabase } from './supabase';

const MAX_ROWS = 6;
const MAX_DOTS = 4;

async function loadSummary() {
  const now = today();
  const [open, done] = await Promise.all([
    run(supabase.from('jobs').select('*').in('status', OPEN_STATUSES).order('start_date').order('id')),
    run(
      supabase
        .from('jobs')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'done')
        .gte('end_date', addMonths(now, 0))
        .lt('end_date', addMonths(now, 1)),
    ),
  ]);
  const upcoming = open.data.filter((job) => job.start_date > now);
  return {
    days: Array.from({ length: 7 }, (_, index) => addDays(now, index)).map((day) => ({
      day,
      jobs: open.data.filter((job) => job.start_date <= day && job.end_date >= day),
    })),
    late: open.data.filter((job) => job.end_date < now),
    current: open.data.filter((job) => job.start_date <= now && job.end_date >= now),
    upcoming,
    week: upcoming.filter((job) => job.start_date <= addDays(now, 7)),
    done: done.count,
  };
}

const toCalendar = (day) => ({ href: `#kalender/${day}` });

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSummary().then(setSummary, (failure) => setError(errorText(failure)));
  }, []);

  const stats = summary && [
    { look: 'in_progress', label: 'Berjalan hari ini', value: summary.current.length },
    { look: 'planned', label: 'Mulai 7 hari ke depan', value: summary.week.length },
    { look: 'late', label: 'Lewat tenggat', value: summary.late.length },
    { look: 'done', label: 'Selesai bulan ini', value: summary.done },
  ];

  return (
    <div className="split">
      <div className="page">
        <header className="page-head">
          <div>
            <h1>Dashboard</h1>
            <p>{formatFull(today())}</p>
          </div>
          <a href="#kalender" className="button primary">
            <i className="fas fa-calendar-days" /> Buka kalender
          </a>
        </header>
        {error && <p className="error" role="alert">{error}</p>}
        {!summary && !error && <p>Memuat…</p>}
        {summary && (
          <>
            <dl className="stats">
              {stats.map(({ look, label, value }) => (
                <div key={look} className={look}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <section>
              <h2>7 hari ke depan</h2>
              <ul className="days">
                {summary.days.map(({ day, jobs }) => (
                  <li key={day}>
                    <a {...toCalendar(day)} aria-label={`${formatFull(day)}, ${jobs.length} pekerjaan`}>
                      <small>{formatWeekday(day)}</small>
                      <strong>{toDate(day).getDate()}</strong>
                      <span>
                        {jobs.slice(0, MAX_DOTS).map(({ id, status }) => (
                          <i key={id} className={status} />
                        ))}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Berjalan dan berikutnya</h2>
              {summary.current.length + summary.upcoming.length === 0 && (
                <p>Belum ada pekerjaan terjadwal. Tambahkan lewat kalender.</p>
              )}
              <JobList
                jobs={[...summary.current, ...summary.upcoming].slice(0, MAX_ROWS)}
                rowProps={(job) => toCalendar(job.start_date)}
              />
            </section>
          </>
        )}
      </div>
      <aside className="side">
        <MiniMonth day={today()} dayProps={toCalendar} />
        {summary && (
          <section>
            <h2>Lewat tenggat</h2>
            {summary.late.length === 0 && <p>Tidak ada. Semua pekerjaan masih sesuai jadwal.</p>}
            <JobList jobs={summary.late.slice(0, MAX_ROWS)} rowProps={(job) => toCalendar(job.end_date)} />
          </section>
        )}
      </aside>
    </div>
  );
}
