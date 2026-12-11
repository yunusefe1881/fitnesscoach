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
        title="No workout program yet"
        description={interactive ? 'Your trainer has not assigned a program yet. Check back soon!' : 'Create a program to start tracking workouts.'}
      />
    );
  }
  if (!workout.day) {
    return (
      <EmptyState
        icon={Moon}
        compact
        title="Rest day"
        description={`No workout scheduled for ${workout.date === todayISO() ? 'today' : formatDate(workout.date)}. Recovery is part of the plan.`}
      />
    );
  }

  const isFuture = workout.date > todayISO();
  const handleToggle = async (exerciseId) => {
    setBusy(true);
    try {
      const result = await toggleExercise(studentId, exerciseId, workout.date);
      if (result.workoutCompleted) toast.success(`🎉 “${workout.day.name}” completed — great work!`);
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
        <ProgressRing value={workout.percent} size={84} stroke={8} sublabel="done" />
        <div className="grow stack-sm">
          <div className="row wrap" style={{ gap: 8 }}>
            <h3 style={{ fontSize: 18 }}>{workout.day.name}</h3>
            {workout.isCompleted ? (
              <Badge tone="success">Completed</Badge>
            ) : workout.completedCount ? (
              <Badge tone="warning">In progress</Badge>
            ) : (
              <Badge>{isFuture ? 'Upcoming' : 'Not started'}</Badge>
            )}
          </div>
          <span className="muted text-sm">
            {workout.program.name} · {workout.completedCount}/{workout.total} exercises
          </span>
          <ProgressBar value={workout.percent} size="sm" label="Workout progress" />
        </div>
      </div>

      {workout.isCompleted && interactive && (
        <div className="row note" style={{ borderColor: 'rgba(34,197,94,.35)' }}>
          <Trophy size={18} className="text-accent" />
          <span className="text-sm">Workout completed. Untick an exercise to undo.</span>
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
          <span className="text-sm subtle">+ {workout.day.exercises.length - exercises.length} more exercises</span>
        )}
      </div>
      {interactive && isFuture && <p className="text-sm subtle">You can mark exercises once this day arrives.</p>}
    </div>
  );
}
