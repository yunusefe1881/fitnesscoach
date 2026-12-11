import { ChevronRight, History } from 'lucide-react';
import { Badge, EmptyState } from '../../ui/index.js';
import { formatDate, formatTime } from '../../../utils/date.js';

export function WorkoutHistory({ history }) {
  if (!history.length) {
    return <EmptyState icon={History} compact title="No workouts logged yet" description="Completed exercises will appear here." />;
  }
  return (
    <div className="stack-sm">
      {history.map((entry) => (
        <details key={entry.key} className="history-item">
          <summary>
            <ChevronRight size={16} className="chev" />
            <div className="grow">
              <div style={{ fontWeight: 600 }}>{entry.dayName}</div>
              <div className="text-xs subtle">{formatDate(entry.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </div>
            <span className="text-sm subtle nums" style={{ marginRight: 8 }}>
              {entry.exercises.length}
              {entry.totalExercises ? `/${entry.totalExercises}` : ''} exercises
            </span>
            {entry.completed ? <Badge tone="success">Completed</Badge> : <Badge tone="warning">Partial</Badge>}
          </summary>
          <div className="history-item__body table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Exercise</th>
                  <th>Sets × reps</th>
                  <th>Weight</th>
                  <th>Logged</th>
                </tr>
              </thead>
              <tbody>
                {entry.exercises.map((e) => (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>
                      {e.sets} × {e.reps}
                    </td>
                    <td>{e.weight ? `${e.weight} kg` : 'Bodyweight'}</td>
                    <td className="subtle">{formatTime(e.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ))}
    </div>
  );
}
