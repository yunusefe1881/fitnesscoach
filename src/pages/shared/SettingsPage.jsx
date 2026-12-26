import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, KeyRound, Database, RotateCcw, Download, UserRound, Mail, LogOut, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { changePassword, updateProfile } from '../../services/authService.js';
import { getStudentByUserId, getTrainerForStudent } from '../../services/studentService.js';
import { exportDatabase, resetDatabase } from '../../data/database.js';
import { Avatar, AvatarPicker, Button, Card, CardBody, CardHeader, ConfirmDialog, PageHeader, Segmented, TextInput } from '../../components/ui/index.js';
import { getThemePreference, setThemePreference } from '../../utils/theme.js';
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
      toast.success('Profil güncellendi.');
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Profil" icon={UserRound} />
      <CardBody>
        <form className="form-grid" onSubmit={submit} noValidate>
          <div className="span-2">
            <AvatarPicker name={values.name} value={values.avatar} onChange={set('avatar')} />
          </div>
          <TextInput label="Ad soyad" required value={values.name} onChange={set('name')} error={errors.name} />
          <TextInput label="E-posta" required type="email" value={values.email} onChange={set('email')} error={errors.email} />
          {user.role === 'trainer' && <TextInput className="span-2" label="Unvan / sertifika" value={values.title} onChange={set('title')} placeholder="ör. Kişisel Antrenör, NASM-CPT" />}
          <div className="form-actions span-2">
            <Button type="submit" icon={Save} loading={busy}>Profili kaydet</Button>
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
      current: [required('Mevcut şifrenizi girin')],
      next: [required('Yeni bir şifre girin'), minLength(6)],
      confirm: [required('Yeni şifreyi doğrulayın'), (v, all) => (v !== all.next ? 'Şifreler eşleşmiyor' : null)],
    });
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    try {
      await changePassword(user.id, values.current, values.next);
      setValues({ current: '', next: '', confirm: '' });
      toast.success('Şifre değiştirildi.');
    } catch (err) {
      setErrors({ current: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Şifre" icon={KeyRound} />
      <CardBody>
        <form className="stack" onSubmit={submit} noValidate>
          <TextInput label="Mevcut şifre" type="password" value={values.current} onChange={set('current')} error={errors.current} autoComplete="current-password" />
          <TextInput label="Yeni şifre" type="password" value={values.next} onChange={set('next')} error={errors.next} autoComplete="new-password" />
          <TextInput label="Yeni şifre (tekrar)" type="password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
          <div className="form-actions">
            <Button type="submit" variant="secondary" icon={KeyRound} loading={busy}>Şifreyi değiştir</Button>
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
      <CardHeader title="Eğitmenim" icon={UserRound} />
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

function AppearanceCard() {
  const [theme, setTheme] = useState(getThemePreference);
  const change = (next) => {
    setThemePreference(next);
    setTheme(next);
  };
  return (
    <Card>
      <CardHeader title="Görünüm" subtitle="Bu cihaz için geçerlidir" icon={Palette} />
      <CardBody>
        <Segmented
          value={theme}
          onChange={change}
          options={[
            { value: 'light', label: 'Açık', icon: Sun },
            { value: 'dark', label: 'Koyu', icon: Moon },
            { value: 'system', label: 'Cihaz ayarı', icon: Monitor },
          ]}
        />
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
    toast.success('Veriler dışa aktarıldı.');
  };

  return (
    <Card>
      <CardHeader title="Veri ve depolama" subtitle="Prototip modu — veriler bu tarayıcının LocalStorage alanında tutulur" icon={Database} />
      <CardBody className="stack">
        <p className="text-sm muted">
          Veriler cihazlar veya tarayıcılar arasında paylaşılmaz ve güvenli değildir. Tüm tabloları (şifreler hariç) JSON olarak dışa aktarabilir veya ilk demo verilerini geri yükleyebilirsiniz.
        </p>
        <div className="row wrap">
          <Button variant="secondary" icon={Download} onClick={download}>JSON dışa aktar</Button>
          <Button variant="danger" icon={RotateCcw} onClick={() => setConfirming(true)}>Demo verilerini sıfırla</Button>
        </div>
      </CardBody>
      <ConfirmDialog
        open={confirming}
        title="Tüm veriler sıfırlansın mı?"
        message="Yaptığınız tüm değişiklikler (öğrenciler, programlar, ölçümler, mesajlar…) silinecek ve demo verileri geri yüklenecek. Oturumunuz kapatılacak."
        confirmLabel="Verileri sıfırla"
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          resetDatabase();
          toast.success('Demo verileri geri yüklendi. Lütfen tekrar giriş yapın.');
          navigate('/login');
        }}
      />
    </Card>
  );
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <>
      <PageHeader title="Ayarlar" actions={<Button variant="secondary" icon={LogOut} onClick={handleLogout}>Çıkış yap</Button>} />
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="stack" style={{ gap: 20 }}>
          <ProfileCard />
          {user.role === 'student' && <MyTrainerCard />}
        </div>
        <div className="stack" style={{ gap: 20 }}>
          <AppearanceCard />
          <PasswordCard />
          <DataCard />
        </div>
      </div>
    </>
  );
}
