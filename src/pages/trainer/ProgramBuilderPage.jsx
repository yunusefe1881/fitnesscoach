import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowUp, ArrowDown, Save, CalendarPlus, Dumbbell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getProgram, saveProgram, validateProgram } from '../../services/workoutService.js';
import { getStudent } from '../../services/studentService.js';
import { Button, Card, EmptyState, Field, Loader, PageHeader, SelectInput, TextArea, TextInput } from '../../components/ui/index.js';
import { WEEKDAYS } from '../../utils/date.js';
import { generateId } from '../../utils/id.js';

const EXERCISE_LIBRARY = [
  'Back Squat', 'Front Squat', 'Goblet Squat', 'Leg Press', 'Romanian Deadlift', 'Deadlift', 'Hip Thrust', 'Walking Lunges',
  'Bulgarian Split Squat', 'Leg Extension', 'Lying Leg Curl', 'Standing Calf Raise', 'Barbell Bench Press', 'Incline Dumbbell Press',
  'Dumbbell Bench Press', 'Push-ups', 'Dips', 'Overhead Press', 'Lateral Raise', 'Face Pull', 'Pull-ups', 'Lat Pulldown',
  'Barbell Row', 'Seated Cable Row', 'Biceps Curl', 'Hammer Curl', 'Triceps Pushdown', 'Plank', 'Dead Bug', 'Hanging Leg Raise',
  'Kettlebell Swing', 'Rowing Machine', 'Treadmill Intervals', 'Battle Ropes', 'Box Step-up',
];

const newExercise = () => ({ key: generateId('tmp'), name: '', sets: 3, reps: '10', weight: 0, restSeconds: 60, description: '' });

function newDay(usedWeekdays, index) {
  const weekday = [0, 1, 2, 3, 4, 5, 6].find((d) => !usedWeekdays.includes(d)) ?? 0;
  return { key: generateId('tmp'), weekday, name: `Workout ${String.fromCharCode(65 + index)}`, exercises: [newExercise()] };
}

/** Program -> editable form state (adds stable React keys). */
function toFormState(program) {
  return {
    id: program.id,
    name: program.name,
    description: program.description || '',
    isActive: program.isActive,
    startDate: program.startDate,
    days: program.days.map((d) => ({ ...d, key: d.id, exercises: d.exercises.map((e) => ({ ...e, key: e.id })) })),
  };
}

function ExerciseRow({ exercise, index, total, onChange, onRemove, onMove }) {
  const set = (field) => (e) => onChange({ ...exercise, [field]: e.target.value });
  return (
    <div className="builder-row">
      <span className="builder-row__index">{index + 1}</span>
      <TextInput label="Exercise" inputClassName="input-sm" list="exercise-library" value={exercise.name} onChange={set('name')} placeholder="e.g. Back Squat" />
      <TextInput label="Sets" inputClassName="input-sm" type="number" min="1" value={exercise.sets} onChange={set('sets')} />
      <TextInput label="Reps" inputClassName="input-sm" value={exercise.reps} onChange={set('reps')} placeholder="8-10" />
      <TextInput label="Weight (kg)" inputClassName="input-sm" type="number" min="0" step="0.5" value={exercise.weight} onChange={set('weight')} />
      <TextInput label="Rest (sec)" inputClassName="input-sm" type="number" min="0" step="15" value={exercise.restSeconds} onChange={set('restSeconds')} />
      <div className="builder-row__remove stack-sm" style={{ gap: 2, paddingTop: 20 }}>
        <Button variant="ghost" size="sm" iconOnly icon={Trash2} onClick={onRemove} disabled={total === 1} aria-label="Remove exercise" title="Remove" />
      </div>
      <div className="builder-row__desc row" style={{ gap: 6 }}>
        <input className="input input-sm grow" value={exercise.description} onChange={set('description')} placeholder="Description / coaching cues (optional)" aria-label="Exercise description" />
        <Button variant="ghost" size="sm" iconOnly icon={ArrowUp} onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move up" />
        <Button variant="ghost" size="sm" iconOnly icon={ArrowDown} onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move down" />
      </div>
    </div>
  );
}

export default function ProgramBuilderPage() {
  const { studentId, programId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await getStudent(studentId);
      if (!s || s.trainerId !== user.id) return setNotFound(true);
      setStudent(s);
      if (programId) {
        const p = await getProgram(programId);
        if (!p || p.studentId !== studentId) return setNotFound(true);
        setForm(toFormState(p));
      } else {
        setForm({ name: '', description: '', isActive: true, days: [newDay([], 0)] });
      }
    })();
  }, [studentId, programId, user.id]);

  if (notFound) return <EmptyState icon={Dumbbell} title="Program not found" description="It may have been deleted." />;
  if (!form || !student) return <Loader />;

  const backTo = `/trainer/students/${studentId}?tab=workouts`;
  const usedWeekdays = form.days.map((d) => Number(d.weekday));

  const updateDay = (key, patch) => setForm((f) => ({ ...f, days: f.days.map((d) => (d.key === key ? { ...d, ...patch } : d)) }));
  const updateExercises = (dayKey, fn) =>
    setForm((f) => ({ ...f, days: f.days.map((d) => (d.key === dayKey ? { ...d, exercises: fn(d.exercises) } : d)) }));

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, studentId, trainerId: user.id };
    const fieldErrors = {};
    if (!form.name.trim()) fieldErrors.name = 'Program name is required';
    setErrors(fieldErrors);
    try {
      validateProgram(payload);
    } catch (err) {
      toast.error(err);
      return;
    }
    setSaving(true);
    try {
      await saveProgram(payload);
      toast.success(programId ? 'Program updated.' : 'Program created and assigned.');
      navigate(backTo);
    } catch (err) {
      toast.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="stack" style={{ gap: 20 }} noValidate>
      <PageHeader
        backTo={backTo}
        backLabel={student.name}
        title={programId ? 'Edit workout program' : 'New workout program'}
        description={`Personalised program for ${student.name}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate(backTo)}>Cancel</Button>
            <Button type="submit" icon={Save} loading={saving}>Save program</Button>
          </>
        }
      />

      <Card>
        <div className="card__body form-grid">
          <TextInput
            label="Program name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            placeholder="e.g. 12-week Hypertrophy"
          />
          <Field label="Status">
            <label className="row" style={{ height: 40, gap: 10 }}>
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
              <span className="text-sm">Set as the active program (replaces the current one)</span>
            </label>
          </Field>
          <TextArea
            className="span-2"
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Goal of the program, progression rules, notes…"
          />
        </div>
      </Card>

      <datalist id="exercise-library">
        {EXERCISE_LIBRARY.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {form.days.map((day, dayIndex) => (
        <div key={day.key} className="builder-day">
          <div className="builder-day__head">
            <SelectInput
              label="Weekday"
              value={day.weekday}
              onChange={(e) => updateDay(day.key, { weekday: Number(e.target.value) })}
              options={WEEKDAYS.map((label, value) => ({ value, label, disabled: value !== Number(day.weekday) && usedWeekdays.includes(value) }))}
              className="grow"
            />
            <TextInput label="Workout day name" value={day.name} onChange={(e) => updateDay(day.key, { name: e.target.value })} placeholder="e.g. Upper Body A" className="grow" />
            <Button
              variant="danger"
              icon={Trash2}
              disabled={form.days.length === 1}
              onClick={() => setForm((f) => ({ ...f, days: f.days.filter((d) => d.key !== day.key) }))}
            >
              Remove day
            </Button>
          </div>
          <div className="builder-day__body">
            <span className="text-sm subtle">
              Day {dayIndex + 1} · {day.exercises.length} exercises
            </span>
            {day.exercises.map((exercise, i) => (
              <ExerciseRow
                key={exercise.key}
                exercise={exercise}
                index={i}
                total={day.exercises.length}
                onChange={(next) => updateExercises(day.key, (list) => list.map((x) => (x.key === exercise.key ? next : x)))}
                onRemove={() => updateExercises(day.key, (list) => list.filter((x) => x.key !== exercise.key))}
                onMove={(dir) =>
                  updateExercises(day.key, (list) => {
                    const next = [...list];
                    [next[i], next[i + dir]] = [next[i + dir], next[i]];
                    return next;
                  })
                }
              />
            ))}
            <div>
              <Button variant="secondary" size="sm" icon={Plus} onClick={() => updateExercises(day.key, (list) => [...list, newExercise()])}>
                Add exercise
              </Button>
            </div>
          </div>
        </div>
      ))}

      <div className="row-between wrap">
        <Button
          variant="secondary"
          icon={CalendarPlus}
          disabled={form.days.length >= 7}
          onClick={() => setForm((f) => ({ ...f, days: [...f.days, newDay(usedWeekdays, f.days.length)] }))}
        >
          Add workout day
        </Button>
        <Button type="submit" icon={Save} loading={saving}>Save program</Button>
      </div>
    </form>
  );
}
