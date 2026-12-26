import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { exerciseSpec, formatSet, repsUnit } from '../../../utils/format.js';
import { HowToLink, SetLogger } from './SetLogger.jsx';

/** The sets that were entered, or the plan when the exercise was only ticked. */
function performedText(exercise) {
  const sets = (exercise.setLog || exercise.performed?.sets || []).filter(Boolean);
  const unit = exercise.performed?.unit || repsUnit(exercise.reps);
  return sets.length ? sets.map((s) => formatSet(s, unit)).join(', ') : exerciseSpec(exercise);
}

/**
 * One exercise. With `onToggle` the whole row is the button, so it is easy to
 * hit mid-workout. `onSaveSet` adds the set-by-set form, open for the next exercise.
 */
export function ExerciseItem({ exercise, index, isNext = false, onToggle, onSaveSet, onRest }) {
  const [openByUser, setOpenByUser] = useState(null);
  const open = Boolean(onSaveSet) && (openByUser ?? isNext);
  const Row = onToggle ? 'button' : 'div';
  const rowProps = onToggle ? { type: 'button', onClick: () => onToggle(exercise), 'aria-pressed': exercise.completed } : {};
  return (
    <div className={`exercise-item ${exercise.completed ? 'done' : ''} ${isNext ? 'next' : ''}`}>
      <div className="exercise-item__row">
        <Row className="exercise-item__main" {...rowProps}>
          <span className={`check-btn ${exercise.completed ? 'checked' : onToggle ? '' : 'check-btn--static'}`} aria-hidden>
            {exercise.completed || onToggle ? <Check size={18} strokeWidth={3} /> : index + 1}
          </span>
          <span className="grow">
            {isNext && <span className="exercise-item__next">Sıradaki</span>}
            <span className="exercise-item__name">{exercise.name}</span>
            <span className="exercise-item__spec">{exercise.completed ? performedText(exercise) : exerciseSpec(exercise)}</span>
            {exercise.description && !exercise.completed && !open && <span className="exercise-item__desc">{exercise.description}</span>}
          </span>
        </Row>
        {onSaveSet && (
          <button type="button" className="sets-btn" aria-expanded={open} aria-label={`${exercise.name}: setler`} onClick={() => setOpenByUser(!open)}>
            Setler
            <ChevronDown size={16} aria-hidden />
          </button>
        )}
      </div>
      {open && <SetLogger exercise={exercise} onSave={onSaveSet} onRest={onRest} />}
    </div>
  );
}

/** Exercises as plain rows, for program and history details. */
export function ExerciseSpecList({ exercises, extra, howTo = false }) {
  return (
    <ul className="spec-list">
      {exercises.map((e) => (
        <li key={e.id}>
          <span className="spec-list__name">{e.name}</span>
          <span className="muted nums">
            {performedText(e)}
            {extra?.(e)}
          </span>
          {e.description && <span className="spec-list__desc">{e.description}</span>}
          {howTo && <HowToLink name={e.name} />}
        </li>
      ))}
    </ul>
  );
}
