/** Days are 'YYYY-MM-DD' strings in local time, as the database stores them. */
const pad = (number) => String(number).padStart(2, '0');

export const toDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function toDate(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

export const today = () => toDay(new Date());

export function addDays(day, count) {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

/** First day of the month `count` months away from the one `day` is in. */
export function addMonths(day, count) {
  const date = toDate(day);
  return toDay(new Date(date.getFullYear(), date.getMonth() + count, 1));
}

/** The weeks (Monday first) that cover the month `day` is in. */
export function monthWeeks(day) {
  const first = addMonths(day, 0);
  const next = addMonths(day, 1);
  const weeks = [];
  let start = addDays(first, -((toDate(first).getDay() + 6) % 7));
  while (start < next) {
    const monday = start;
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(monday, index)));
    start = addDays(start, 7);
  }
  return weeks;
}

/** Whole days from `day` until today. */
export const daysSince = (day) => Math.round((toDate(today()) - toDate(day)) / 86400000);

const formatter = (options) => {
  const format = new Intl.DateTimeFormat('id-ID', options);
  return (day) => format.format(toDate(day));
};

export const formatMonth = formatter({ month: 'long', year: 'numeric' });
export const formatFull = formatter({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatWeekday = formatter({ weekday: 'short' });
const formatShort = formatter({ day: 'numeric', month: 'short' });

export const formatRange = ({ start_date, end_date }) =>
  start_date === end_date ? formatShort(start_date) : `${formatShort(start_date)} – ${formatShort(end_date)}`;
