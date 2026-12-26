import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Dumbbell, GraduationCap, LogIn, UserPlus, Apple, LineChart, MessageSquare, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Brand } from '../../components/layout/AppLayout.jsx';
import { Avatar, Button, Segmented, TextInput } from '../../components/ui/index.js';
import { ROLE_LABELS } from '../../constants.js';
import { email, hasErrors, minLength, required, validate } from '../../utils/validation.js';

const DEMO_ACCOUNTS = [
  { role: 'trainer', name: 'Alex Morgan', email: 'trainer@fitcoach.app', label: 'Eğitmen, 6 öğrenci' },
  { role: 'student', name: 'Emma Carter', email: 'emma@fitcoach.app', label: 'Öğrenci, yağ yakma' },
  { role: 'student', name: 'Daniel Reed', email: 'daniel@fitcoach.app', label: 'Öğrenci, kas kazanma' },
];

const FEATURES = [
  { icon: ClipboardList, text: 'Kişiye özel antrenman programları' },
  { icon: Apple, text: 'Öğün öğün beslenme planı' },
  { icon: LineChart, text: 'Kilo ve ölçü takibi' },
  { icon: MessageSquare, text: 'Eğitmen ve öğrenci arasında mesajlaşma' },
];

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('trainer');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={`/${user.role}`} replace />;

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setFormError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const schema = {
      email: [required('E-posta zorunludur'), email()],
      password: [required('Şifre zorunludur'), minLength(6)],
    };
    if (mode === 'register') schema.name = [required('Ad soyad zorunludur'), minLength(2)];
    const found = validate(values, schema);
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      const u = mode === 'login' ? await login({ ...values, role }) : await register(values);
      toast.success(mode === 'login' ? `Tekrar hoş geldiniz, ${u.name.split(' ')[0]}!` : 'Eğitmen hesabı oluşturuldu.');
      navigate(`/${u.role}`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const signInWithDemo = async (account) => {
    setBusy(true);
    try {
      const u = await login({ email: account.email, password: 'demo123', role: account.role });
      toast.success(`${u.name} olarak giriş yapıldı`);
      navigate(`/${u.role}`);
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth__hero">
        <Brand />
        <div>
          <h1>Antrenmanı planlayın, gelişimi birlikte görün.</h1>
          <p className="auth__lead">Eğitmen programı hazırlar, öğrenci yaptığını işaretler. İkisi de aynı ekrana bakar.</p>
        </div>
        <ul className="auth__features">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text}>
              <Icon size={22} aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section className="auth__panel">
        <form className="auth__form" onSubmit={submit} noValidate>
          <div className="auth__mobile-brand">
            <Brand />
          </div>
          <div>
            <h2 style={{ fontSize: 28 }}>{mode === 'login' ? 'Giriş yap' : 'Eğitmen hesabı oluştur'}</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              {mode === 'login' ? 'Devam etmek için rolünüzü seçip giriş yapın.' : 'Öğrenciler, eğitmenleri tarafından eklenir.'}
            </p>
          </div>

          {mode === 'login' && (
            <Segmented
              value={role}
              onChange={setRole}
              options={[
                { value: 'trainer', label: 'Eğitmen', icon: Dumbbell },
                { value: 'student', label: 'Öğrenci', icon: GraduationCap },
              ]}
            />
          )}

          {mode === 'register' && (
            <TextInput label="Ad soyad" value={values.name} onChange={set('name')} error={errors.name} placeholder="Ahmet Yılmaz" autoComplete="name" />
          )}
          <TextInput
            label="E-posta"
            type="email"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
            placeholder="siz@example.com"
            autoComplete="email"
          />
          <TextInput
            label="Şifre"
            type="password"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            placeholder="••••••••"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {formError && <div className="badge badge--danger badge--plain" style={{ height: 'auto', padding: '8px 12px', whiteSpace: 'normal' }}>{formError}</div>}

          <Button type="submit" block loading={busy} icon={mode === 'login' ? LogIn : UserPlus}>
            {mode === 'login' ? `${ROLE_LABELS[role]} olarak giriş yap` : 'Hesap oluştur'}
          </Button>

          <p className="text-sm muted" style={{ textAlign: 'center' }}>
            {mode === 'login' ? 'Yeni eğitmen misiniz? ' : 'Zaten hesabınız var mı? '}
            <button
              type="button"
              className="auth__switch"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrors({});
                setFormError('');
              }}
            >
              {mode === 'login' ? 'Hesap oluşturun' : 'Giriş yapın'}
            </button>
          </p>

          {mode === 'login' && (
            <div className="demo-accounts">
              <div className="row-between">
                <span style={{ fontWeight: 650 }}>Demo hesaplar</span>
                <span className="text-sm muted">Dokunun, giriş yapılsın</span>
              </div>
              {DEMO_ACCOUNTS.map((account) => (
                <button key={account.email} type="button" className="demo-account" onClick={() => signInWithDemo(account)} disabled={busy}>
                  <Avatar name={account.name} size={38} />
                  <div className="grow">
                    <div style={{ fontWeight: 600 }}>{account.name}</div>
                    <div className="text-sm muted">{account.label}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
