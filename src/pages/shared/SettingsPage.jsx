import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, KeyRound, Database, RotateCcw, Download, UserRound, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { changePassword, updateProfile } from '../../services/authService.js';
import { getStudentByUserId, getTrainerForStudent } from '../../services/studentService.js';
import { exportDatabase, resetDatabase } from '../../data/database.js';
import { Avatar, AvatarPicker, Button, Card, CardBody, CardHeader, ConfirmDialog, PageHeader, TextInput } from '../../components/ui/index.js';
import { email, hasErrors, minLength, required, validate } from '../../utils/validation.js';

function ProfileCard() {
  const { user } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ name: user.name, email: user.email, avatar: user.avatar, title: user.title || '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setValues({ name: user.name, email: user.email, avatar: user.avatar, title: user.title || '' });
  }, [user]);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e?.target ? e.target.value : e }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values, { name: [required(), minLength(2)], email: [required(), email()] });
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      await updateProfile(user.id, { ...values, title: user.role === 'trainer' ? values.title : undefined });
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Profile" icon={UserRound} />
      <CardBody>
        <form className="form-grid" onSubmit={submit} noValidate>
          <div className="span-2">
            <AvatarPicker name={values.name} value={values.avatar} onChange={set('avatar')} />
          </div>
          <TextInput label="Full name" required value={values.name} onChange={set('name')} error={errors.name} />
          <TextInput label="Email" required type="email" value={values.email} onChange={set('email')} error={errors.email} />
          {user.role === 'trainer' && <TextInput className="span-2" label="Title / certification" value={values.title} onChange={set('title')} placeholder="e.g. Personal Trainer · NASM-CPT" />}
          <div className="form-actions span-2">
            <Button type="submit" icon={Save} loading={busy}>Save profile</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function PasswordCard() {
  const { user } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(values, {
      current: [required('Enter your current password')],
      next: [required('Enter a new password'), minLength(6)],
      confirm: [required('Confirm the new password'), (v, all) => (v !== all.next ? 'Passwords do not match' : null)],
    });
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      await changePassword(user.id, values.current, values.next);
      setValues({ current: '', next: '', confirm: '' });
      toast.success('Password changed.');
    } catch (err) {
      setErrors({ current: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Password" icon={KeyRound} />
      <CardBody>
        <form className="stack" onSubmit={submit} noValidate>
          <TextInput label="Current password" type="password" value={values.current} onChange={set('current')} error={errors.current} autoComplete="current-password" />
          <TextInput label="New password" type="password" value={values.next} onChange={set('next')} error={errors.next} autoComplete="new-password" />
          <TextInput label="Confirm new password" type="password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
          <div className="form-actions">
            <Button type="submit" variant="secondary" icon={KeyRound} loading={busy}>Change password</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function MyTrainerCard() {
  const { user } = useAuth();
  const query = useQuery(async () => {
    const student = await getStudentByUserId(user.id);
    return student ? getTrainerForStudent(student.id) : null;
  }, [user.id]);
  const trainer = query.data;
  if (!trainer) return null;
  return (
    <Card>
      <CardHeader title="My trainer" icon={UserRound} />
      <CardBody>
        <div className="row">
          <Avatar name={trainer.name} src={trainer.avatar} size={48} />
          <div>
            <div style={{ fontWeight: 600 }}>{trainer.name}</div>
            <div className="text-sm subtle">{trainer.title}</div>
            <div className="text-sm muted row" style={{ gap: 6 }}><Mail size={13} /> {trainer.email}</div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function DataCard() {
  const toast = useToast();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  const download = () => {
    const blob = new Blob([JSON.stringify(exportDatabase(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitcoach-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported.');
  };

  return (
    <Card>
      <CardHeader title="Data & storage" subtitle="Prototype mode — data lives in this browser's LocalStorage" icon={Database} />
      <CardBody className="stack">
        <p className="text-sm muted">
          Data is not shared between devices or browsers and is not secure. Export a JSON snapshot of all tables (passwords excluded) or restore the original demo data.
        </p>
        <div className="row wrap">
          <Button variant="secondary" icon={Download} onClick={download}>Export JSON</Button>
          <Button variant="danger" icon={RotateCcw} onClick={() => setConfirming(true)}>Reset demo data</Button>
        </div>
      </CardBody>
      <ConfirmDialog
        open={confirming}
        title="Reset all data?"
        message="Every change you made (students, programs, measurements, messages…) will be erased and the demo data restored. You will be signed out."
        confirmLabel="Reset data"
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          resetDatabase();
          toast.success('Demo data restored. Please sign in again.');
          navigate('/login');
        }}
      />
    </Card>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Settings" description="Manage your account and app data." />
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="stack" style={{ gap: 20 }}>
          <ProfileCard />
          {user.role === 'student' && <MyTrainerCard />}
        </div>
        <div className="stack" style={{ gap: 20 }}>
          <PasswordCard />
          <DataCard />
        </div>
      </div>
    </>
  );
}
