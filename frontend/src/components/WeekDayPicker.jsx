import { clubTime, dayjs, ISO_DATE } from '../utils/dates';
import { WEEKDAYS_SHORT } from '../utils/format';

const sessionsLabel = (n) => (n ? `${n} зан.` : '—');

const sessionCount = (sessions, day) =>
  sessions.filter((s) => clubTime(s.start_at).format(ISO_DATE) === day.format(ISO_DATE)).length;

// Seven day chips of one week; value is the day index 0 (Mon) .. 6 (Sun).
// `sessions` (optional) adds the number of sessions under each day, so empty days are visible at once
export default function WeekDayPicker({ monday, value, onChange, isDisabled, sessions }) {
  const today = dayjs().startOf('day');

  return (
    <div className="chip-row" role="tablist">
      {WEEKDAYS_SHORT.map((label, index) => {
        const day = monday.add(index, 'day');
        const active = index === value;
        return (
          <button
            key={label}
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
