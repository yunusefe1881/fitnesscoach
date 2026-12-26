import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowUp, ArrowDown, Save, CalendarPlus, Dumbbell, LayoutTemplate, Library } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getProgram, saveProgram, validateProgram } from '../../services/workoutService.js';
import { getStudent } from '../../services/studentService.js';
import { Button, Card, EmptyState, Field, Loader, PageHeader, SelectInput, TextArea, TextInput } from '../../components/ui/index.js';
import { ExercisePickerModal } from '../../components/features/workouts/ExercisePickerModal.jsx';
import { TemplateModal } from '../../components/features/workouts/TemplateModal.jsx';
import { EXERCISE_LIBRARY } from '../../data/exerciseLibrary.js';
import { WEEKDAYS } from '../../utils/date.js';
import { generateId } from '../../utils/id.js';

const newExercise = (name = '') => ({ key: generateId('tmp'), name, sets: 3, reps: '10', weight: 0, restSeconds: 60, description: '' });

function newDay(usedWeekdays, index) {
  const weekday = [0, 1, 2, 3, 4, 5, 6].find((d) => !usedWeekdays.includes(d)) ?? 0;
  return { key: generateId('tmp'), weekday, name: `Antrenman ${String.fromCharCode(65 + index)}`, exercises: [newExercise()] };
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
      <TextInput label="Egzersiz" inputClassName="input-sm" list="exercise-library" value={exercise.name} onChange={set('name')} placeholder="ör. Barbell Back Squat" />
      <TextInput label="Set" inputClassName="input-sm" type="number" min="1" value={exercise.sets} onChange={set('sets')} />
      <TextInput label="Tekrar" inputClassName="input-sm" value={exercise.reps} onChange={set('reps')} placeholder="8-10" />
      <TextInput label="Ağırlık (kg)" inputClassName="input-sm" type="number" min="0" step="0.5" value={exercise.weight} onChange={set('weight')} />
      <TextInput label="Dinlenme (sn)" inputClassName="input-sm" type="number" min="0" step="15" value={exercise.restSeconds} onChange={set('restSeconds')} />
      <div className="builder-row__remove stack-sm" style={{ gap: 2, paddingTop: 20 }}>
        <Button variant="ghost" size="sm" iconOnly icon={Trash2} onClick={onRemove} disabled={total === 1} aria-label="Egzersizi kaldır" title="Kaldır" />
      </div>
      <div className="builder-row__desc row" style={{ gap: 6 }}>
        <input className="input input-sm grow" value={exercise.description} onChange={set('description')} placeholder="Açıklama / teknik ipuçları (isteğe bağlı)" aria-label="Egzersiz açıklaması" />
        <Button variant="ghost" size="sm" iconOnly icon={ArrowUp} onClick={() => onMove(-1)} disabled={index === 0} aria-label="Yukarı taşı" />
        <Button variant="ghost" size="sm" iconOnly icon={ArrowDown} onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Aşağı taşı" />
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
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [pickerDayKey, setPickerDayKey] = useState(null);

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

  if (notFound) return <EmptyState icon={Dumbbell} title="Program bulunamadı" description="Silinmiş olabilir." />;
  if (!form || !student) return <Loader />;

  const backTo = `/trainer/students/${studentId}?tab=workouts`;
  const usedWeekdays = form.days.map((d) => Number(d.weekday));

  const updateDay = (key, patch) => setForm((f) => ({ ...f, days: f.days.map((d) => (d.key === key ? { ...d, ...patch } : d)) }));
  const updateExercises = (dayKey, fn) =>
    setForm((f) => ({ ...f, days: f.days.map((d) => (d.key === dayKey ? { ...d, exercises: fn(d.exercises) } : d)) }));

  // Chosen exercises replace rows that were left blank.
  const addFromLibrary = (names) => {
    updateExercises(pickerDayKey, (list) => [...list.filter((x) => x.name.trim()), ...names.map((name) => newExercise(name))]);
    setPickerDayKey(null);
  };

  const startFromTemplate = (template) => {
    setForm((f) => ({
      ...f,
      name: template.name,
      description: template.description,
      days: template.days.map((d) => ({ ...d, key: generateId('tmp'), exercises: d.exercises.map((e) => ({ ...e, key: generateId('tmp') })) })),
    }));
    setTemplatesOpen(false);
    toast.success(`“${template.name}” şablonu forma aktarıldı.`);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, studentId, trainerId: user.id };
    const fieldErrors = {};
    if (!form.name.trim()) fieldErrors.name = 'Program adı zorunludur';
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
      toast.success(programId ? 'Program güncellendi.' : 'Program oluşturuldu ve atandı.');
      navigate(backTo);
    } catch (err) {
      toast.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <form onSubmit={handleSave} className="stack" style={{ gap: 20 }} noValidate>
      <PageHeader
        backTo={backTo}
        backLabel={student.name}
        title={programId ? 'Antrenman programını düzenle' : 'Yeni antrenman programı'}
        description={`${student.name} için kişisel program`}
        actions={
          <>
            {!programId && <Button variant="secondary" icon={LayoutTemplate} onClick={() => setTemplatesOpen(true)}>Şablondan başla</Button>}
            <Button variant="secondary" onClick={() => navigate(backTo)}>Vazgeç</Button>
            <Button type="submit" icon={Save} loading={saving}>Programı kaydet</Button>
          </>
        }
      />

      <Card>
        <div className="card__body form-grid">
          <TextInput
            label="Program adı"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            placeholder="ör. 12 Haftalık Hipertrofi"
          />
          <Field label="Durum">
            <label className="row" style={{ minHeight: 46, gap: 10 }}>
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} style={{ width: 22, height: 22, accentColor: 'var(--accent)' }} />
              <span className="text-sm">Aktif program yap (mevcut programın yerini alır)</span>
            </label>
          </Field>
          <TextArea
            className="span-2"
            label="Açıklama"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Programın amacı, ilerleme kuralları, notlar…"
          />
        </div>
      </Card>

      <datalist id="exercise-library">
        {EXERCISE_LIBRARY.map((e) => (
          <option key={e.url} value={e.name}>{e.categoryLabel}</option>
        ))}
      </datalist>

      {form.days.map((day, dayIndex) => (
        <div key={day.key} className="builder-day">
          <div className="builder-day__head">
            <SelectInput
              label="Gün"
              value={day.weekday}
              onChange={(e) => updateDay(day.key, { weekday: Number(e.target.value) })}
              options={WEEKDAYS.map((label, value) => ({ value, label, disabled: value !== Number(day.weekday) && usedWeekdays.includes(value) }))}
              className="grow"
            />
            <TextInput label="Antrenman günü adı" value={day.name} onChange={(e) => updateDay(day.key, { name: e.target.value })} placeholder="ör. Üst Vücut A" className="grow" />
            <Button
              variant="ghost"
              icon={Trash2}
              disabled={form.days.length === 1}
              onClick={() => setForm((f) => ({ ...f, days: f.days.filter((d) => d.key !== day.key) }))}
            >
              Günü kaldır
            </Button>
          </div>
          <div className="builder-day__body">
            <span className="text-sm subtle">
              {dayIndex + 1}. gün, {day.exercises.length} egzersiz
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
            <div className="row wrap" style={{ gap: 8 }}>
              <Button size="sm" icon={Library} onClick={() => setPickerDayKey(day.key)}>
                Kütüphaneden ekle
              </Button>
              <Button variant="secondary" size="sm" icon={Plus} onClick={() => updateExercises(day.key, (list) => [...list, newExercise()])}>
                Egzersiz ekle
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
          Antrenman günü ekle
        </Button>
        <Button type="submit" icon={Save} loading={saving}>Programı kaydet</Button>
      </div>
    </form>
    <TemplateModal open={templatesOpen} onClose={() => setTemplatesOpen(false)} trainerId={user.id} onChoose={startFromTemplate} />
    <ExercisePickerModal
      open={Boolean(pickerDayKey)}
      onClose={() => setPickerDayKey(null)}
      onAdd={addFromLibrary}
      dayName={form.days.find((d) => d.key === pickerDayKey)?.name || 'Antrenman'}
    />
    </>
  );
}
