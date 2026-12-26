import { WEEKDAYS } from '../../../utils/date.js';
import { ExerciseSpecList } from './ExerciseItem.jsx';

/** Read-only table view of every day in a program. */
export function ProgramView({ program }) {
  return (
    <div className="stack">
      {program.description && <p className="muted text-sm">{program.description}</p>}
      {program.days.map((day) => (
        <div key={day.id} className="history-item">
          <div className="row-between" style={{ padding: '12px 16px' }}>
            <div>
              <div style={{ fontWeight: 600 }}>{day.name}</div>
              <div className="text-sm muted">{WEEKDAYS[day.weekday]}</div>
            </div>
            <span className="text-sm muted">{day.exercises.length} egzersiz</span>
          </div>
          <div className="history-item__body">
            <ExerciseSpecList exercises={day.exercises} howTo />
          </div>
        </div>
      ))}
    </div>
  );
}
