import { ChevronRight, History } from 'lucide-react';
import { Badge, EmptyState } from '../../ui/index.js';
import { formatDate, formatTime } from '../../../utils/date.js';
import { ExerciseSpecList } from './ExerciseItem.jsx';
import { FeedbackSummary } from './WorkoutFeedback.jsx';

export function WorkoutHistory({ history }) {
  if (!history.length) {
    return <EmptyState icon={History} compact title="Henüz kayıtlı antrenman yok" description="Tamamlanan egzersizler burada görünecek." />;
  }
  return (
    <div className="stack-sm">
      {history.map((entry) => (
        <details key={entry.key} className="history-item">
          <summary>
            <ChevronRight size={16} className="chev" />
            <div className="grow">
              <div style={{ fontWeight: 600 }}>{entry.dayName}</div>
              <div className="text-sm muted">
                {formatDate(entry.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, {entry.exercises.length}
                {entry.totalExercises ? `/${entry.totalExercises}` : ''} egzersiz
              </div>
            </div>
            {entry.completed ? <Badge tone="success">Tamamlandı</Badge> : <Badge tone="warning">Kısmi</Badge>}
          </summary>
          <div className="history-item__body">
            {entry.feedback && (
              <div style={{ padding: 12 }}>
                <FeedbackSummary feedback={entry.feedback} />
              </div>
            )}
            <ExerciseSpecList exercises={entry.exercises} extra={(e) => ` (${formatTime(e.completedAt)})`} />
          </div>
        </details>
      ))}
    </div>
  );
}
