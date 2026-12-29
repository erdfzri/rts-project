import { formatFull, formatMonth, monthWeeks, toDate, today } from './dates';

const WEEKDAYS = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];

/** Small calendar of the month `day` is in. `dayProps(day)` gives an `href` or an `onClick`. */
export default function MiniMonth({ day: shown, dayProps }) {
  return (
    <section>
      <h2>{formatMonth(shown)}</h2>
      <div className="mini">
        {WEEKDAYS.map((name, index) => (
          <span key={index} aria-hidden="true">{name}</span>
        ))}
        {monthWeeks(shown)
          .flat()
          .map((day) => {
            const props = dayProps(day);
            const Day = props.href ? 'a' : 'button';
            const className = [day.slice(0, 7) !== shown.slice(0, 7) && 'outside', day === today() && 'today'];
            return (
              <Day
                key={day}
                type={props.href ? undefined : 'button'}
                className={className.filter(Boolean).join(' ')}
                aria-label={formatFull(day)}
                {...props}
              >
                {toDate(day).getDate()}
              </Day>
            );
          })}
      </div>
    </section>
  );
}
