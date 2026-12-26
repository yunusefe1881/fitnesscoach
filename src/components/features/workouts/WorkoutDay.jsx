import { useRef } from 'react';
import { Moon, Dumbbell } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { useRestTimer } from '../../../context/RestTimerContext.jsx';
import { logSet } from '../../../services/performanceService.js';
import { toggleExercise } from '../../../services/workoutService.js';
import { Badge, EmptyState, ProgressBar } from '../../ui/index.js';
import { ExerciseItem } from './ExerciseItem.jsx';
import { FeedbackSummary, WorkoutFeedback } from './WorkoutFeedback.jsx';
import { formatDate, todayISO } from '../../../utils/date.js';
import { formatSet, repsUnit } from '../../../utils/format.js';

function statusOf(workout, isFuture) {
  if (workout.isCompleted) return { tone: 'success', label: 'Tamamlandı' };
  if (workout.completedCount) return { tone: 'warning', label: 'Devam ediyor' };
  return { tone: 'neutral', label: isFuture ? 'Yaklaşan' : 'Başlanmadı' };
}

/**
 * A single day's workout. When `studentId` + `interactive` are given the
 * student can tick exercises; otherwise it renders read-only (trainer view).
 */
export function WorkoutDay({ workout, studentId, interactive = false, compact = false }) {
  const toast = useToast();
  const restTimer = useRestTimer();
  const saving = useRef(false);
  const queue = useRef(Promise.resolve());

  if (!workout?.program) {
    return (
      <EmptyState
        icon={Dumbbell}
        compact
        title="Henüz antrenman programı yok"
        description={interactive ? 'Eğitmeniniz henüz bir program atamadı. Mesajlar bölümünden sorabilirsiniz.' : 'Antrenmanları takip etmek için bir program oluşturun.'}
      />
    );
  }
  const isToday = workout.date === todayISO();
  if (!workout.day) {
    return (
      <EmptyState
        icon={Moon}
        compact
        title="Dinlenme günü"
        description={`${isToday ? 'Bugün' : formatDate(workout.date)} için planlanmış antrenman yok. Dinlenmek de planın bir parçası.`}
      />
    );
  }

  const isFuture = workout.date > todayISO();
  const canTrack = interactive && !isFuture;
  const all = workout.day.exercises;
  const exercises = compact ? all.slice(0, 4) : all;
  const nextId = canTrack ? all.find((e) => !e.completed)?.id : undefined;

  const startRest = (exercise) => restTimer.start(exercise.restSeconds, exercise.name);

  const finishWorkout = () => {
    restTimer.stop();
    toast.success(`“${workout.day.name}” tamamlandı. Harika iş!`);
  };

  const handleToggle = async (exercise) => {
    if (saving.current) return;
    saving.current = true;
    try {
      const result = await toggleExercise(studentId, exercise.id, workout.date);
      if (result.workoutCompleted) {
        finishWorkout();
      } else if (!exercise.completed && isToday && workout.completedCount + 1 < workout.total) {
        startRest(exercise);
      }
    } catch (err) {
      toast.error(err);
    } finally {
      saving.current = false;
    }
  };

  // Sets are saved one after another, so quick taps never overwrite each other.
  const handleSaveSet = (exercise, index, values) => {
    const isNewSet = values && !exercise.setLog[index];
    const task = queue.current.then(() => logSet(studentId, exercise.id, workout.date, index, values));
    queue.current = task.catch(() => {});
    return task.then((result) => {
      if (result.isRecord) toast.success(`Yeni rekor! ${exercise.name}: ${formatSet(values, repsUnit(exercise.reps))}`);
      if (result.workoutCompleted) finishWorkout();
      else if (isNewSet && isToday && exercise.restSeconds) startRest(exercise);
    });
  };

  const list = (
    <div className="exercise-list">
      {exercises.map((exercise, i) => (
        <ExerciseItem
          key={`${workout.date}-${exercise.id}`}
          index={i}
          exercise={exercise}
          isNext={exercise.id === nextId}
          onToggle={canTrack ? handleToggle : undefined}
          onSaveSet={canTrack ? handleSaveSet : undefined}
          onRest={canTrack && isToday ? startRest : undefined}
        />
      ))}
    </div>
  );

  if (interactive) {
    return (
      <>
        <div className="today">
          <h2 className="today__title">{workout.day.name}</h2>
          <p className="today__meta">
            {isToday ? 'Bugün' : formatDate(workout.date, { weekday: 'long', day: 'numeric', month: 'long' })}, {workout.program.name}
          </p>
          <div className="today__progress">
            <ProgressBar value={workout.percent} label="Antrenman ilerlemesi" />
            <span className="nums">
              {workout.completedCount}/{workout.total} egzersiz
            </span>
          </div>
        </div>
        <p className="workout-note text-sm muted" style={{ paddingTop: 16 }}>
          {isFuture
            ? 'Egzersizleri günü geldiğinde işaretleyebilirsiniz.'
            : workout.isCompleted
              ? 'Antrenman tamamlandı. Geri almak için bir egzersize yeniden dokunun.'
              : 'Setlerinizi tek tek girin veya egzersize dokunup tamamını işaretleyin.'}
        </p>
        {list}
        {canTrack && (
          <div className="workout-feedback">
            <WorkoutFeedback key={workout.date} workout={workout} studentId={studentId} />
          </div>
        )}
      </>
    );
  }

  const status = statusOf(workout, isFuture);
  return (
    <div className="stack">
      <div className="stack-sm">
        <div className="row-between">
          <h4 style={{ fontSize: 18 }}>{workout.day.name}</h4>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <div className="row">
          <div className="grow">
            <ProgressBar value={workout.percent} label="Antrenman ilerlemesi" />
          </div>
          <span className="text-sm muted nums">
            {workout.completedCount}/{workout.total} egzersiz
          </span>
        </div>
      </div>
      {workout.feedback && <FeedbackSummary feedback={workout.feedback} />}
      {list}
      {all.length > exercises.length && <span className="text-sm muted">ve {all.length - exercises.length} egzersiz daha</span>}
    </div>
  );
}
