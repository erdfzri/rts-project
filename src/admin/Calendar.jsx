import { useEffect, useState } from 'react';
import JobForm from './JobForm';
import JobList from './JobList';
import MiniMonth from './MiniMonth';
import { addMonths, formatFull, formatMonth, monthWeeks, toDate, today } from './dates';
import { OPEN_STATUSES, statusLabel } from './jobInfo';
import { errorText, run, supabase } from './supabase';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const MAX_LANES = 2;
const MAX_DEADLINES = 5;

const isOn = (job, day) => job.start_date <= day && job.end_date >= day;

/** Gives every job in a week a lane, so that overlapping bars never collide. */
function layOutWeek(week, jobs) {
  const laneEnds = [];
  return jobs
    .filter((job) => job.start_date <= week[6] && job.end_date >= week[0])
    .map((job) => {
      const from = Math.max(0, week.indexOf(job.start_date));
      const to = job.end_date > week[6] ? 6 : week.indexOf(job.end_date);
      let lane = laneEnds.findIndex((end) => end < from);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = to;
      return { job, from, to, lane };
    });
}

function Week({ week, month, jobs, selected, onSelect, onOpen }) {
  const bars = layOutWeek(week, jobs);

  return (
    <div className="week">
      {week.map((day, index) => {
        const count = bars.filter(({ from, to }) => from <= index && to >= index).length;
        const hidden = bars.filter(({ from, to, lane }) => lane >= MAX_LANES && from <= index && to >= index).length;
        const className = ['day', day.slice(0, 7) !== month && 'outside', day === today() && 'today'];
        return (
          <button
            key={day}
            type="button"
            className={className.filter(Boolean).join(' ')}
            style={{ gridColumn: index + 1 }}
            aria-label={`${formatFull(day)}, ${count} pekerjaan`}
            aria-pressed={day === selected}
            onClick={() => onSelect(day)}
          >
            <span>{toDate(day).getDate()}</span>
            {hidden > 0 && <small>+{hidden} lagi</small>}
          </button>
        );
      })}
      {bars
        .filter(({ lane }) => lane < MAX_LANES)
        .map(({ job, from, to, lane }) => (
          <button
            key={job.id}
            type="button"
            className={`bar ${job.status} lane-${lane}`}
            style={{ gridColumn: `${from + 1} / ${to + 2}`, gridRow: lane + 2 }}
            title={`${job.title} (${job.client}), ${statusLabel(job.status)}`}
            onClick={() => onOpen(job)}
          >
            <strong>{job.title}</strong>
            <span>{job.client}</span>
          </button>
        ))}
    </div>
  );
}

/** `day` is the day to open, from the address (#kalender/2026-12-29). */
export default function Calendar({ param: day }) {
  const [selected, setSelected] = useState(/^\d{4}-\d\d-\d\d$/.test(day) ? day : today());
  // The day's own list shows once a day is chosen, not for today by default.
  const [picked, setPicked] = useState(Boolean(day));
  const [jobs, setJobs] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [clientNames, setClientNames] = useState([]);
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0); // raised to load the jobs again
  const [error, setError] = useState('');
  const month = selected.slice(0, 7);
  const weeks = monthWeeks(selected);
  const firstDay = weeks[0][0];
  const lastDay = weeks.at(-1)[6];

  useEffect(() => {
    let active = true;
    const query = supabase
      .from('jobs')
      .select('*')
      .lte('start_date', lastDay)
      .gte('end_date', firstDay)
      .order('start_date')
      .order('end_date', { ascending: false })
      .order('id');
    run(query).then(
      ({ data }) => {
        if (!active) return;
        setJobs(data);
        setError('');
      },
      (failure) => active && setError(errorText(failure)),
    );
    return () => {
      active = false;
    };
  }, [firstDay, lastDay, version]);

  useEffect(() => {
    let active = true;
    const query = supabase
      .from('jobs')
      .select('*')
      .in('status', OPEN_STATUSES)
      .order('end_date')
      .order('id')
      .limit(MAX_DEADLINES);
    run(query).then(
      ({ data }) => active && setDeadlines(data),
      (failure) => active && setError(errorText(failure)),
    );
    return () => {
      active = false;
    };
  }, [version]);

  useEffect(() => {
    // Only suggestions for the form, so it still works without them.
    run(supabase.from('clients').select('name').order('name')).then(
      ({ data }) => setClientNames(data.map(({ name }) => name)),
      (failure) => console.error(failure),
    );
  }, []);

  const pick = (next) => {
    setSelected(next);
    setPicked(true);
  };
  const show = (next) => {
    setSelected(next);
    setPicked(false);
  };
  const onDay = jobs.filter((job) => isOn(job, selected));

  return (
    <div className="split">
      <div className="page fill">
        <header className="page-head">
          <h1 aria-live="polite">{formatMonth(selected)}</h1>
          <div className="actions">
            <button type="button" className="button" onClick={() => show(today())}>Hari ini</button>
            <button
              type="button"
              className="button primary square"
              aria-label="Bulan sebelumnya"
              onClick={() => show(addMonths(selected, -1))}
            >
              <i className="fas fa-chevron-left" />
            </button>
            <button
              type="button"
              className="button primary square"
              aria-label="Bulan berikutnya"
              onClick={() => show(addMonths(selected, 1))}
            >
              <i className="fas fa-chevron-right" />
            </button>
          </div>
        </header>
        {error && <p className="error" role="alert">{error}</p>}
        <section className="calendar" aria-label="Kalender Kerja">
          <div className="weekdays" aria-hidden="true">
            {WEEKDAYS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          {weeks.map((week) => (
            <Week
              key={week[0]}
              week={week}
              month={month}
              jobs={jobs}
              selected={picked ? selected : null}
              onSelect={pick}
              onOpen={setEditing}
            />
          ))}
        </section>
      </div>
      <aside className="side">
        <MiniMonth
          day={addMonths(selected, 1)}
          dayProps={(next) => ({ onClick: () => pick(next) })}
        />
        <button
          type="button"
          className="button dark"
          onClick={() => {
            setPicked(true);
            setEditing({ start_date: selected, end_date: selected });
          }}
        >
          <i className="fas fa-plus" /> Tambah pekerjaan
        </button>
        {picked && (
          <section className="day-panel">
            <h2>{formatFull(selected)}</h2>
            {onDay.length === 0 && <p>Belum ada pekerjaan di tanggal ini.</p>}
            <JobList jobs={onDay} rowProps={(job) => ({ onClick: () => setEditing(job) })} />
          </section>
        )}
        {deadlines.length > 0 && (
          <section>
            <h2>Tenggat terdekat</h2>
            <JobList jobs={deadlines} rowProps={(job) => ({ onClick: () => setEditing(job) })} />
          </section>
        )}
      </aside>
      {editing && (
        <JobForm
          job={editing}
          clientNames={clientNames}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setVersion((current) => current + 1);
          }}
        />
      )}
    </div>
  );
}
