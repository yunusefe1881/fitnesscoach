import { Check, X, Clock, Moon, Dot } from 'lucide-react';
import { WEEKDAYS_SHORT, parseISODate } from '../../../utils/date.js';

const STATUS_ICON = {
  completed: Check,
  missed: X,
  partial: Clock,
  'in-progress': Clock,
  today: Dot,
  upcoming: Dot,
  rest: Moon,
};
const STATUS_TEXT = {
  completed: 'Tamamlandı',
  missed: 'Kaçırıldı',
  partial: 'Kısmen yapıldı',
  'in-progress': 'Devam ediyor',
  today: 'Bugün',
  upcoming: 'Yaklaşan',
  rest: 'Dinlenme günü',
};

/** Seven-day overview. Pass `onSelect` to make days clickable. */
export function WeekStrip({ days, selectedDate, onSelect }) {
  return (
    <div className="week-strip">
      {days.map((d) => {
        const Icon = STATUS_ICON[d.status];
        const Tag = onSelect ? 'button' : 'div';
        return (
          <Tag
            key={d.date}
            type={onSelect ? 'button' : undefined}
            className={`week-day week-day--${d.status} ${selectedDate === d.date ? 'selected' : ''}`}
            onClick={onSelect ? () => onSelect(d.date) : undefined}
            title={`${d.day ? d.day.name + ' · ' : ''}${STATUS_TEXT[d.status]}`}
          >
            <span className="week-day__name">{WEEKDAYS_SHORT[d.weekday]}</span>
            <span className="week-day__num">{parseISODate(d.date).getDate()}</span>
            <span className="week-day__dot">
              <Icon size={13} strokeWidth={3} />
            </span>
            <span className="week-day__label truncate">{d.day ? d.day.name : 'Dinlenme'}</span>
          </Tag>
        );
      })}
    </div>
  );
}
