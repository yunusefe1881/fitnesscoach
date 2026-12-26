import { ChevronRight, History } from 'lucide-react';
import { Badge, EmptyState } from '../../ui/index.js';
import { formatDate, formatTime } from '../../../utils/date.js';
import { formatNumber } from '../../../utils/format.js';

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
              <div className="text-xs subtle">{formatDate(entry.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </div>
            <span className="text-sm subtle nums" style={{ marginRight: 8 }}>
              {entry.exercises.length}
              {entry.totalExercises ? `/${entry.totalExercises}` : ''} egzersiz
            </span>
            {entry.completed ? <Badge tone="success">Tamamlandı</Badge> : <Badge tone="warning">Kısmi</Badge>}
          </summary>
          <div className="history-item__body table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Egzersiz</th>
                  <th>Set × tekrar</th>
                  <th>Ağırlık</th>
                  <th>Kayıt saati</th>
                </tr>
              </thead>
              <tbody>
                {entry.exercises.map((e) => (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>
                      {e.sets} × {e.reps}
                    </td>
                    <td>{e.weight ? `${formatNumber(e.weight)} kg` : 'Vücut ağırlığı'}</td>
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
