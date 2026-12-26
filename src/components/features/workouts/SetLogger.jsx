import { useState } from 'react';
import { Check, ExternalLink, Timer } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { howToUrl } from '../../../data/exerciseLibrary.js';
import { formatClock, formatNumber, formatRest, formatSet, repsUnit } from '../../../utils/format.js';

export function HowToLink({ name }) {
  const url = howToUrl(name);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="how-to" aria-label={`${name} nasıl yapılır? (MACFit, yeni sekmede açılır)`}>
      Nasıl yapılır? <ExternalLink size={15} aria-hidden />
    </a>
  );
}

/** "22,5" and "22.5" are both fine; an empty weight means bodyweight. */
const parse = (text) => Number(String(text).trim().replace(',', '.'));
const show = (n) => (n ? formatNumber(n) : '');

function SetRow({ number, planned, saved, previous, unit, onSave }) {
  const toast = useToast();
  const start = saved || planned;
  const [weight, setWeight] = useState(show(start.weight));
  const [reps, setReps] = useState(show(start.reps));

  const values = () => ({ weight: parse(weight), reps: parse(reps) });
  const save = async (next) => {
    try {
      await onSave(next);
    } catch (err) {
      toast.error(err);
    }
  };
  // Editing a set that is already ticked saves the correction.
  const saveEdit = () => {
    const next = values();
    if (saved && (next.weight !== saved.weight || next.reps !== saved.reps)) save(next);
  };
  const usePrevious = () => {
    setWeight(show(previous.weight));
    setReps(show(previous.reps));
    if (saved) save(previous);
  };

  return (
    <div className={`set-row ${saved ? 'set-row--done' : ''}`}>
      <span className="set-row__no">{number}</span>
      {previous ? (
        <button type="button" className="set-row__prev" onClick={usePrevious} aria-label={`Geçen sefer ${formatSet(previous, unit)}. Bu değerleri kullan`}>
          {previous.weight ? `${formatNumber(previous.weight)} × ${previous.reps}` : previous.reps}
        </button>
      ) : (
        <span className="set-row__prev muted">Yok</span>
      )}
      <input className="input" inputMode="decimal" value={weight} placeholder="0" onChange={(e) => setWeight(e.target.value)} onBlur={saveEdit} onFocus={(e) => e.target.select()} aria-label={`${number}. set, ağırlık (kg)`} />
      <input className="input" inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} onBlur={saveEdit} onFocus={(e) => e.target.select()} aria-label={`${number}. set, ${unit}`} />
      <button type="button" className={`set-row__check ${saved ? 'checked' : ''}`} aria-pressed={Boolean(saved)} aria-label={`${number}. seti ${saved ? 'geri al' : 'kaydet'}`} onClick={() => save(saved ? null : values())}>
        <Check size={20} strokeWidth={3} aria-hidden />
      </button>
    </div>
  );
}

/** Weight and reps for each planned set, next to the numbers from last time. */
export function SetLogger({ exercise, onSave, onRest }) {
  const unit = repsUnit(exercise.reps);
  const reps = parseInt(exercise.reps, 10);
  const planned = { weight: exercise.weight, reps: Number.isNaN(reps) ? 0 : reps };
  const count = Math.max(exercise.sets, exercise.setLog.length);
  return (
    <div className="set-logger">
      {exercise.description && <p className="text-sm muted">{exercise.description}</p>}
      <div className="set-row set-row--head" aria-hidden>
        <span>Set</span>
        <span>Geçen sefer</span>
        <span>Kg</span>
        <span className="set-row__unit">{unit}</span>
        <span />
      </div>
      {Array.from({ length: count }, (_, i) => (
        <SetRow
          key={i}
          number={i + 1}
          unit={unit}
          planned={planned}
          saved={exercise.setLog[i]}
          previous={exercise.previous[i]}
          onSave={(values) => onSave(exercise, i, values)}
        />
      ))}
      <div className="set-logger__foot">
        <HowToLink name={exercise.name} />
        {onRest && exercise.restSeconds > 0 && (
          <button type="button" className="rest-btn" onClick={() => onRest(exercise)} aria-label={`${formatRest(exercise.restSeconds)} dinlenme sayacını başlat`}>
            <Timer size={16} aria-hidden />
            Dinlen {formatClock(exercise.restSeconds)}
          </button>
        )}
      </div>
    </div>
  );
}
