import { useEffect, useRef, useState } from 'react';
import { Check, Flame, Minus, Plus, Target } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { logHabit } from '../../../services/habitService.js';
import { formatNumber } from '../../../utils/format.js';
import { formatDate } from '../../../utils/date.js';
import { Button, Card, CardBody, CardHeader, EmptyState, ProgressBar } from '../../ui/index.js';
import { HabitSettingsModal } from './HabitSettingsModal.jsx';

function HabitRow({ habit, interactive }) {
  const toast = useToast();
  const [value, setValue] = useState(habit.today);
  const [text, setText] = useState(null);
  const queue = useRef(Promise.resolve());
  useEffect(() => setValue(habit.today), [habit.today]);

  // Quick taps are saved one after another so none of them is lost.
  const save = (next) => {
    const clean = Math.max(0, next);
    setValue(clean);
    queue.current = queue.current.then(() => logHabit(habit, clean)).catch((err) => toast.error(err));
  };
  const commitText = () => {
    // "8.000" is eight thousand here, not eight.
    const next = Number(text.trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
    if (text.trim() && !Number.isNaN(next)) save(next);
    setText(null);
  };
  const met = value >= habit.target;

  return (
    <div className="habit">
      <div className="habit__head">
        <div className="grow">
          <div style={{ fontWeight: 650 }}>{habit.label}</div>
          <div className="text-sm muted nums">
            {!interactive && `Bugün ${formatNumber(value)}, `}hedef {formatNumber(habit.target)} {habit.unit}
          </div>
        </div>
        {interactive && (
          <div className="stepper">
            <button type="button" onClick={() => save(value - habit.step)} disabled={value <= 0} aria-label={`${habit.label}: ${formatNumber(habit.step)} azalt`}><Minus size={18} /></button>
            <input
              inputMode="decimal"
              aria-label={`${habit.label}, bugün (${habit.unit})`}
              value={text ?? formatNumber(value)}
              onFocus={(e) => { setText(formatNumber(value)); requestAnimationFrame(() => e.target.select()); }}
              onChange={(e) => setText(e.target.value)}
              onBlur={commitText}
              onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
            />
            <button type="button" onClick={() => save(value + habit.step)} aria-label={`${habit.label}: ${formatNumber(habit.step)} ekle`}><Plus size={18} /></button>
          </div>
        )}
      </div>
      <ProgressBar value={(value / habit.target) * 100} label={`${habit.label} hedefi`} />
      <div className="row-between">
        <ol className="habit__week" aria-label="Son 7 gün">
          {habit.week.map((d) => {
            const ok = d === habit.week.at(-1) ? met : d.met;
            return (
              <li key={d.date} className={ok ? 'met' : ''} title={`${formatDate(d.date, { weekday: 'long' })}: ${formatNumber(d.value)} ${habit.unit}`}>
                {ok && <Check size={12} strokeWidth={4} aria-hidden />}
                <span className="sr-only">{formatDate(d.date, { weekday: 'long' })}: {ok ? 'hedef tamam' : 'hedefin altında'}</span>
              </li>
            );
          })}
        </ol>
        {habit.streak > 1 && <span className="habit__streak"><Flame size={16} aria-hidden /> {habit.streak} gün üst üste</span>}
      </div>
    </div>
  );
}

/** Daily targets. The student fills them in; trainer and student can both set targets. */
export function HabitsCard({ habits, studentId, interactive = false }) {
  const [editing, setEditing] = useState(false);
  return (
    <Card>
      <CardHeader
        title={interactive ? 'Bugünkü alışkanlıklar' : 'Alışkanlıklar'}
        icon={Target}
        action={habits.length > 0 && <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Hedefler</Button>}
      />
      {habits.length ? (
        <CardBody className="habits">
          {habits.map((h) => <HabitRow key={h.id} habit={h} interactive={interactive} />)}
        </CardBody>
      ) : (
        <EmptyState icon={Target} compact title="Henüz günlük hedef yok" description="Su, adım ve uyku gibi alışkanlıklar için günlük hedef belirleyin." action={<Button variant="secondary" onClick={() => setEditing(true)}>Hedef belirle</Button>} />
      )}
      <HabitSettingsModal open={editing} onClose={() => setEditing(false)} studentId={studentId} habits={habits} />
    </Card>
  );
}
