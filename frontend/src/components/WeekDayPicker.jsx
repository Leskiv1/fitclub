import { clubTime, dayjs, ISO_DATE } from '../utils/dates';
import { WEEKDAYS_SHORT } from '../utils/format';

const sessionsLabel = (n) => (n ? `${n} зан.` : '—');

const sessionCount = (sessions, day) =>
  sessions.filter((s) => clubTime(s.start_at).format(ISO_DATE) === day.format(ISO_DATE)).length;

// Seven day chips from `start` (a Monday for a week, today for "the next 7 days"); value is the
// index 0..6 of the chosen chip. `sessions` (optional) adds the number of sessions under each day.
export default function WeekDayPicker({ start, value, onChange, isDisabled, sessions }) {
  const today = dayjs().startOf('day');

  return (
    <div className="chip-row" role="tablist">
      {WEEKDAYS_SHORT.map((_, index) => {
        const day = start.add(index, 'day');
        const label = WEEKDAYS_SHORT[(day.day() + 6) % 7];
        const active = index === value;
        return (
          <button
            key={day.format(ISO_DATE)}
            type="button"
            role="tab"
            aria-selected={active}
            className={`day-chip ${active ? 'day-chip--active' : ''}`}
            disabled={isDisabled?.(day)}
            onClick={() => onChange(index)}
          >
            <small>{day.isSame(today) ? 'Сьогодні' : label}</small>
            <strong>{day.date()}</strong>
            <small>
              {sessions ? sessionsLabel(sessionCount(sessions, day)) : day.format('MMM')}
            </small>
          </button>
        );
      })}
    </div>
  );
}
