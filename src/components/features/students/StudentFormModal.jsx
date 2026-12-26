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
      name: [required('Ad soyad zorunludur'), minLength(2)],
      email: [required('E-posta zorunludur'), email()],
      age: [required('Yaş zorunludur'), number({ min: 10, max: 100, integer: true })],
      height: [required('Boy zorunludur'), number({ min: 100, max: 250 }, 'Boy 100–250 cm arasında olmalı')],
      password: isEdit ? [minLength(6)] : [required('Bir başlangıç şifresi belirleyin'), minLength(6)],
    };
    if (!isEdit) schema.weight = [required('Mevcut kilo zorunludur'), number({ min: 20, max: 400 }, 'Kilo 20–400 kg arasında olmalı')];
    const found = validate(values, schema);
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      const saved = isEdit ? await updateStudent(student.id, values) : await createStudent(user.id, values);
      toast.success(isEdit ? 'Öğrenci güncellendi.' : `${saved.name} öğrencilerinize eklendi.`);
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
      title={isEdit ? 'Öğrenciyi düzenle' : 'Yeni öğrenci ekle'}
      subtitle={isEdit ? 'Profil ve hesap bilgilerini güncelleyin.' : 'Öğrenci bu e-posta ve şifre ile giriş yapabilir.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Vazgeç</Button>
          <Button type="submit" form="student-form" icon={isEdit ? Save : UserPlus} loading={busy}>
            {isEdit ? 'Değişiklikleri kaydet' : 'Öğrenci ekle'}
          </Button>
        </>
      }
    >
      <form id="student-form" className="form-grid" onSubmit={submit} noValidate>
        <div className="span-2">
          <AvatarPicker name={values.name} value={values.avatar} onChange={set('avatar')} />
        </div>
        <TextInput label="Ad soyad" required value={values.name} onChange={set('name')} error={errors.name} placeholder="ör. Ayşe Yılmaz" />
        <TextInput label="E-posta" required type="email" value={values.email} onChange={set('email')} error={errors.email} placeholder="ayse@example.com" />
        <TextInput
          label={isEdit ? 'Yeni şifre' : 'Başlangıç şifresi'}
          required={!isEdit}
          type="text"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          hint={isEdit ? 'Mevcut şifreyi korumak için boş bırakın' : 'Bunu öğrenciyle paylaşın (en az 6 karakter)'}
          placeholder={isEdit ? '••••••' : 'ör. demo123'}
        />
        <TextInput label="Telefon" value={values.phone} onChange={set('phone')} placeholder="+90 555 000 00 00" />
        <TextInput label="Yaş" required type="number" value={values.age} onChange={set('age')} error={errors.age} />
        <TextInput label="Boy (cm)" required type="number" value={values.height} onChange={set('height')} error={errors.height} />
        {!isEdit && (
          <TextInput
            label="Mevcut kilo (kg)"
            required
            type="number"
            step="0.1"
            value={values.weight}
            onChange={set('weight')}
            error={errors.weight}
            hint="İlk ölçüm olarak kaydedilir"
          />
        )}
        <SelectInput label="Cinsiyet" value={values.gender} onChange={set('gender')} options={GENDERS} />
        <SelectInput label="Hedef" value={values.goal} onChange={set('goal')} options={GOALS} />
        <SelectInput label="Durum" value={values.status} onChange={set('status')} options={STUDENT_STATUSES} />
      </form>
    </Modal>
  );
}
