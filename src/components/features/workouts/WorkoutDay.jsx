import { useState } from 'react';
import { Moon, Trophy, Dumbbell } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { toggleExercise } from '../../../services/workoutService.js';
import { Badge, EmptyState, ProgressBar, ProgressRing } from '../../ui/index.js';
import { ExerciseItem } from './ExerciseItem.jsx';
import { formatDate, todayISO } from '../../../utils/date.js';

/**
 * A single day's workout. When `studentId` + `interactive` are given the
 * student can tick exercises; otherwise it renders read-only (trainer view).
 */
export function WorkoutDay({ workout, studentId, interactive = false, compact = false }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!workout?.program) {
    return (
      <EmptyState
        icon={Dumbbell}
        compact
        title="Henüz antrenman programı yok"
        description={interactive ? 'Eğitmeniniz henüz bir program atamadı. Kısa süre sonra tekrar bakın!' : 'Antrenmanları takip etmek için bir program oluşturun.'}
      />
    );
  }
  if (!workout.day) {
    return (
      <EmptyState
        icon={Moon}
        compact
        title="Dinlenme günü"
        description={`${workout.date === todayISO() ? 'Bugün' : formatDate(workout.date)} için planlanmış antrenman yok. Dinlenmek de planın bir parçası.`}
      />
    );
  }

  const isFuture = workout.date > todayISO();
  const handleToggle = async (exerciseId) => {
    setBusy(true);
    try {
      const result = await toggleExercise(studentId, exerciseId, workout.date);
      if (result.workoutCompleted) toast.success(`🎉 “${workout.day.name}” tamamlandı — harika iş!`);
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  const exercises = compact ? workout.day.exercises.slice(0, 4) : workout.day.exercises;

  return (
    <div className="stack">
      <div className="row" style={{ gap: 20 }}>
        <ProgressRing value={workout.percent} size={84} stroke={8} sublabel="tamam" />
        <div className="grow stack-sm">
          <div className="row wrap" style={{ gap: 8 }}>
            <h3 style={{ fontSize: 18 }}>{workout.day.name}</h3>
            {workout.isCompleted ? (
              <Badge tone="success">Tamamlandı</Badge>
            ) : workout.completedCount ? (
              <Badge tone="warning">Devam ediyor</Badge>
            ) : (
              <Badge>{isFuture ? 'Yaklaşan' : 'Başlanmadı'}</Badge>
            )}
          </div>
          <span className="muted text-sm">
            {workout.program.name} · {workout.completedCount}/{workout.total} egzersiz
          </span>
          <ProgressBar value={workout.percent} size="sm" label="Antrenman ilerlemesi" />
        </div>
      </div>

      {workout.isCompleted && interactive && (
        <div className="row note" style={{ borderColor: 'rgba(34,197,94,.35)' }}>
          <Trophy size={18} className="text-accent" />
          <span className="text-sm">Antrenman tamamlandı. Geri almak için bir egzersizin işaretini kaldırın.</span>
        </div>
      )}

      <div className="stack-sm">
        {exercises.map((exercise, i) => (
          <ExerciseItem
            key={exercise.id}
            index={i}
            exercise={exercise}
            onToggle={interactive && !isFuture ? handleToggle : undefined}
            disabled={busy}
          />
        ))}
        {compact && workout.day.exercises.length > exercises.length && (
          <span className="text-sm subtle">+ {workout.day.exercises.length - exercises.length} egzersiz daha</span>
        )}
      </div>
      {interactive && isFuture && <p className="text-sm subtle">Egzersizleri günü geldiğinde işaretleyebilirsiniz.</p>}
    </div>
  );
}
