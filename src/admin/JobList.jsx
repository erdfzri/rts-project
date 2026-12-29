import { daysSince, formatRange, today } from './dates';
import { OPEN_STATUSES, statusLabel } from './jobInfo';

const ICONS = {
  planned: 'fa-calendar-days',
  in_progress: 'fa-play',
  done: 'fa-check',
  cancelled: 'fa-xmark',
  late: 'fa-triangle-exclamation',
};

/** Jobs as rows. `rowProps(job)` gives either an `href` or an `onClick`. */
export default function JobList({ jobs, rowProps }) {
  return (
    <ul className="jobs">
      {jobs.map((job) => {
        const props = rowProps(job);
        const Row = props.href ? 'a' : 'button';
        const isLate = OPEN_STATUSES.includes(job.status) && job.end_date < today();
        const look = isLate ? 'late' : job.status;
        return (
          <li key={job.id}>
            <Row type={props.href ? undefined : 'button'} className={`job ${look}`} {...props}>
              <i className={`fas ${ICONS[look]}`} />
              <span>
                <strong>{job.title}</strong>
                <small>{job.client}</small>
                <small>
                  {formatRange(job)} · {isLate ? `lewat ${daysSince(job.end_date)} hari` : statusLabel(job.status)}
                </small>
              </span>
            </Row>
          </li>
        );
      })}
    </ul>
  );
}
