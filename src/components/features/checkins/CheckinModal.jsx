import { useEffect, useState } from 'react';
import { useToast } from '../../../context/ToastContext.jsx';
import { saveCheckin } from '../../../services/checkinService.js';
import { CHECKIN_FIELDS } from '../../../constants.js';
import { Button, Modal, RatingScale, TextArea } from '../../ui/index.js';

export function CheckinModal({ open, onClose, studentId, checkin }) {
  const toast = useToast();
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setValues(checkin || {});
  }, [open, checkin]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveCheckin(studentId, values);
      toast.success('Haftalık durumunuz eğitmeninize iletildi.');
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
      title="Haftalık durum"
      subtitle="Dört kısa soru. Yanıtlarınız eğitmeninize gider."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Vazgeç</Button>
          <Button type="submit" form="checkin-form" loading={busy}>Gönder</Button>
        </>
      }
    >
      <form id="checkin-form" className="stack" style={{ gap: 20 }} onSubmit={submit}>
        {CHECKIN_FIELDS.map((f) => (
          <RatingScale key={f.key} label={f.question} options={f.options} value={values[f.key]} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} />
        ))}
        <TextArea label="Eklemek istedikleriniz" rows={3} maxLength={1000} value={values.note || ''} onChange={(e) => setValues((s) => ({ ...s, note: e.target.value }))} placeholder="İsteğe bağlı" />
      </form>
    </Modal>
  );
}
