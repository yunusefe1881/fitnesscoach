import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { saveHabits } from '../../../services/habitService.js';
import { HABIT_PRESETS } from '../../../constants.js';
import { generateId } from '../../../utils/id.js';
import { Button, Modal, TextInput } from '../../ui/index.js';

const toRow = (habit) => ({ ...habit, key: habit.id || generateId('tmp') });

export function HabitSettingsModal({ open, onClose, studentId, habits }) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);

  // Loaded only on opening, so a background reload does not undo edits.
  useEffect(() => {
    if (open) setRows((habits.length ? habits : HABIT_PRESETS).map(toRow));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const change = (key, patch) => setRows((list) => list.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const missing = HABIT_PRESETS.filter((p) => !rows.some((r) => r.label === p.label));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveHabits(studentId, rows);
      toast.success('Günlük hedefler kaydedildi.');
      onClose();
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Günlük hedefler"
      subtitle="Listeden çıkardığınız alışkanlığın geçmişi silinmez."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Vazgeç</Button>
          <Button type="submit" form="habit-form" loading={busy}>Hedefleri kaydet</Button>
        </>
      }
    >
      <form id="habit-form" className="stack" onSubmit={submit} noValidate>
        {rows.map((r) => (
          <div key={r.key} className="habit-edit">
            <TextInput label="Alışkanlık" value={r.label} maxLength={40} onChange={(e) => change(r.key, { label: e.target.value })} />
            <TextInput label="Hedef" type="number" min="0" step="any" value={r.target} onChange={(e) => change(r.key, { target: e.target.value })} />
            <TextInput label="Birim" value={r.unit} maxLength={12} onChange={(e) => change(r.key, { unit: e.target.value })} />
            <Button variant="ghost" iconOnly icon={Trash2} aria-label={`${r.label || 'Alışkanlığı'} çıkar`} onClick={() => setRows((list) => list.filter((x) => x.key !== r.key))} />
          </div>
        ))}
        <div className="row wrap" style={{ gap: 8 }}>
          {missing.map((p) => (
            <Button key={p.label} variant="secondary" size="sm" icon={Plus} onClick={() => setRows((list) => [...list, toRow(p)])}>{p.label}</Button>
          ))}
          <Button variant="secondary" size="sm" icon={Plus} onClick={() => setRows((list) => [...list, toRow({ label: '', unit: 'kez', target: 1, step: 1 })])}>Kendi alışkanlığım</Button>
        </div>
      </form>
    </Modal>
  );
}
