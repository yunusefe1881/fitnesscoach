import { useEffect, useState } from 'react';
import { Save, UserPlus } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { createStudent, updateStudent } from '../../../services/studentService.js';
import { GENDERS, GOALS, STUDENT_STATUSES } from '../../../constants.js';
import { AvatarPicker, Button, Modal, SelectInput, TextInput } from '../../ui/index.js';
import { email, hasErrors, minLength, number, required, validate } from '../../../utils/validation.js';

const EMPTY = {
  name: '',
  email: '',
  password: '',
  age: '',
  height: '',
  weight: '',
  gender: 'female',
  goal: GOALS[0],
  phone: '',
  status: 'active',
  avatar: null,
};

/** Create (no `student`) or edit (with `student`) a student. */
export function StudentFormModal({ open, onClose, student, onSaved }) {
  const { user } = useAuth();
  const toast = useToast();
  const isEdit = Boolean(student);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      student
        ? {
            ...EMPTY,
            name: student.name,
            email: student.email,
            age: student.age ?? '',
            height: student.height ?? '',
            gender: student.gender || 'other',
            goal: student.goal || GOALS[0],
            phone: student.phone || '',
            status: student.status,
            avatar: student.avatar,
          }
        : EMPTY,
    );
  }, [open, student]);

  const set = (field) => (e) => {
    const value = e?.target ? e.target.value : e;
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const schema = {
      name: [required('Full name is required'), minLength(2)],
      email: [required('Email is required'), email()],
      age: [required('Age is required'), number({ min: 10, max: 100, integer: true })],
      height: [required('Height is required'), number({ min: 100, max: 250 }, 'Height must be 100–250 cm')],
      password: isEdit ? [minLength(6)] : [required('Set an initial password'), minLength(6)],
    };
    if (!isEdit) schema.weight = [required('Current weight is required'), number({ min: 20, max: 400 }, 'Weight must be 20–400 kg')];
    const found = validate(values, schema);
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      const saved = isEdit ? await updateStudent(student.id, values) : await createStudent(user.id, values);
      toast.success(isEdit ? 'Student updated.' : `${saved.name} added to your students.`);
      onClose();
      onSaved?.(saved);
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
      size="lg"
      title={isEdit ? 'Edit student' : 'Add new student'}
      subtitle={isEdit ? 'Update profile and account details.' : 'The student can sign in with this email and password.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="student-form" icon={isEdit ? Save : UserPlus} loading={busy}>
            {isEdit ? 'Save changes' : 'Add student'}
          </Button>
        </>
      }
    >
      <form id="student-form" className="form-grid" onSubmit={submit} noValidate>
        <div className="span-2">
          <AvatarPicker name={values.name} value={values.avatar} onChange={set('avatar')} />
        </div>
        <TextInput label="Full name" required value={values.name} onChange={set('name')} error={errors.name} placeholder="e.g. Sarah Johnson" />
        <TextInput label="Email" required type="email" value={values.email} onChange={set('email')} error={errors.email} placeholder="sarah@example.com" />
        <TextInput
          label={isEdit ? 'New password' : 'Initial password'}
          required={!isEdit}
          type="text"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          hint={isEdit ? 'Leave empty to keep the current password' : 'Share this with the student (min. 6 characters)'}
          placeholder={isEdit ? '••••••' : 'e.g. demo123'}
        />
        <TextInput label="Phone" value={values.phone} onChange={set('phone')} placeholder="+44 7700 900000" />
        <TextInput label="Age" required type="number" value={values.age} onChange={set('age')} error={errors.age} />
        <TextInput label="Height (cm)" required type="number" value={values.height} onChange={set('height')} error={errors.height} />
        {!isEdit && (
          <TextInput
            label="Current weight (kg)"
            required
            type="number"
            step="0.1"
            value={values.weight}
            onChange={set('weight')}
            error={errors.weight}
            hint="Saved as the first measurement"
          />
        )}
        <SelectInput label="Gender" value={values.gender} onChange={set('gender')} options={GENDERS} />
        <SelectInput label="Goal" value={values.goal} onChange={set('goal')} options={GOALS} />
        <SelectInput label="Status" value={values.status} onChange={set('status')} options={STUDENT_STATUSES} />
      </form>
    </Modal>
  );
}
