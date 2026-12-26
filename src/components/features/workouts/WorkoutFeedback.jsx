import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { saveWorkoutFeedback } from '../../../services/checkinService.js';
import { EFFORT_OPTIONS, effortLabel } from '../../../constants.js';
import { Button, RatingScale, TextArea } from '../../ui/index.js';

/** Read-only: how hard it was, plus the student's note. */
export function FeedbackSummary({ feedback, children }) {
  return (
    <div className="note feedback">
      <div className="row-between wrap">
        <strong>Antrenmanın zorluğu: {effortLabel(feedback.effort).toLocaleLowerCase('tr-TR')}</strong>
        {children}
      </div>
      {feedback.note && <p className="note__content">{feedback.note}</p>}
    </div>
  );
}

/** Asks the student how the workout went; offered early once something is done. */
export function WorkoutFeedback({ workout, studentId }) {
  const toast = useToast();
  const { feedback } = workout;
  const [open, setOpen] = useState(false);
  const [effort, setEffort] = useState(feedback?.effort);
  const [note, setNote] = useState(feedback?.note || '');
  const [busy, setBusy] = useState(false);

  if (feedback && !open) {
    return (
      <FeedbackSummary feedback={feedback}>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Düzenle</Button>
      </FeedbackSummary>
    );
  }
  if (!open && !workout.isCompleted) {
    return workout.completedCount ? (
      <Button variant="secondary" icon={MessageSquareText} onClick={() => setOpen(true)}>Eğitmenime not bırak</Button>
    ) : null;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveWorkoutFeedback({ studentId, dayId: workout.day.id, dayName: workout.day.name, date: workout.date, effort, note });
      toast.success('Geri bildiriminiz eğitmeninize iletildi.');
      setOpen(false);
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="note stack feedback" onSubmit={submit}>
      <RatingScale label="Antrenman ne kadar zordu?" options={EFFORT_OPTIONS} value={effort} onChange={setEffort} />
      <TextArea label="Eğitmeninize not" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="ör. Son sette dizim ağrıdı" />
      <Button type="submit" loading={busy}>Geri bildirimi gönder</Button>
    </form>
  );
}
