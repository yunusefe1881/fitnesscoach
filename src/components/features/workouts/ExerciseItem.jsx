import { Check } from 'lucide-react';
import { formatNumber, formatRest } from '../../../utils/format.js';

export function ExerciseSpecs({ exercise }) {
  return (
    <div className="exercise-specs">
      <span className="spec">
        <span className="spec__label">Set</span>
        <span className="spec__value">{exercise.sets}</span>
      </span>
      <span className="spec">
        <span className="spec__label">Tekrar</span>
        <span className="spec__value">{exercise.reps}</span>
      </span>
      <span className="spec">
        <span className="spec__label">Ağırlık</span>
        <span className="spec__value">{exercise.weight ? `${formatNumber(exercise.weight)} kg` : 'Vücut ağırlığı'}</span>
      </span>
      <span className="spec">
        <span className="spec__label">Dinlenme</span>
        <span className="spec__value">{formatRest(exercise.restSeconds)}</span>
      </span>
    </div>
  );
}

export function ExerciseItem({ exercise, index, onToggle, disabled }) {
  const interactive = Boolean(onToggle);
  return (
    <div className={`exercise-item ${exercise.completed ? 'done' : ''}`}>
      {interactive ? (
        <button
          type="button"
          className={`check-btn ${exercise.completed ? 'checked' : ''}`}
          onClick={() => onToggle(exercise.id)}
          disabled={disabled}
          aria-pressed={exercise.completed}
          aria-label={`${exercise.name}: ${exercise.completed ? 'yapılmadı' : 'yapıldı'} olarak işaretle`}
        >
          <Check size={16} strokeWidth={3} />
        </button>
      ) : (
        <span className={`check-btn ${exercise.completed ? 'checked' : ''}`} aria-hidden>
          {exercise.completed ? <Check size={16} strokeWidth={3} /> : <span className="text-xs subtle">{index + 1}</span>}
        </span>
      )}
      <div className="grow">
        <div className="exercise-item__name">{exercise.name}</div>
        <ExerciseSpecs exercise={exercise} />
        {exercise.description && <p className="exercise-item__desc">{exercise.description}</p>}
      </div>
    </div>
  );
}
