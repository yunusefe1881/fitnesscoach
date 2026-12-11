import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { addMeasurement, updateMeasurement } from '../../../services/measurementService.js';
import { MEASUREMENT_FIELDS } from '../../../constants.js';
import { Button, Modal, TextArea, TextInput } from '../../ui/index.js';
import { hasErrors, number, required, validate } from '../../../utils/validation.js';
import { todayISO } from '../../../utils/date.js';

const LIMITS = { weight: [20, 400], waist: [30, 250], chest: [40, 250], arm: [10, 80], leg: [20, 120], hip: [40, 250] };

function emptyValues() {
  return { date: todayISO(), weight: '', waist: '', chest: '', arm: '', leg: '', hip: '', note: '' };
}

export function MeasurementFormModal({ open, onClose, studentId, measurement, loggedByStudent = false }) {
  const toast = useToast();
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      measurement
        ? Object.fromEntries(Object.keys(emptyValues()).map((k) => [k, measurement[k] ?? '']))
        : emptyValues(),
    );
  }, [open, measurement]);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const schema = { date: [required('Date is required')] };
    MEASUREMENT_FIELDS.forEach(({ key, label }) => {
      const [min, max] = LIMITS[key];
      schema[key] = [
        ...(key === 'weight' ? [required('Weight is required')] : []),
        number({ min, max }, `${label} must be between ${min} and ${max}`),
      ];
    });
    const found = validate(values, schema);
    if (values.date > todayISO()) found.date = 'Date cannot be in the future';
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      if (measurement) await updateMeasurement(measurement.id, values);
      else await addMeasurement(studentId, values, { loggedByStudent });
      toast.success(measurement ? 'Measurement updated.' : 'Measurement saved.');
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
      title={measurement ? 'Edit measurement' : 'Log measurements'}
      subtitle="Weight in kg, circumferences in cm. Only weight is required."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="measurement-form" icon={Save} loading={busy}>Save</Button>
        </>
      }
    >
      <form id="measurement-form" className="form-grid" onSubmit={submit} noValidate>
        <TextInput label="Date" type="date" required max={todayISO()} value={values.date} onChange={set('date')} error={errors.date} />
        {MEASUREMENT_FIELDS.map(({ key, label, unit }) => (
          <TextInput
            key={key}
            label={`${label} (${unit})`}
            required={key === 'weight'}
            type="number"
            step="0.1"
            inputMode="decimal"
            value={values[key]}
            onChange={set(key)}
            error={errors[key]}
            placeholder={key === 'weight' ? 'e.g. 72.5' : 'optional'}
          />
        ))}
        <TextArea className="span-2" label="Note" rows={2} value={values.note} onChange={set('note')} placeholder="How are you feeling? Any context for this check-in…" />
      </form>
    </Modal>
  );
}
