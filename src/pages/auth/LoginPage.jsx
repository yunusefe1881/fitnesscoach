import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Dumbbell, GraduationCap, LogIn, UserPlus, Apple, LineChart, MessageSquare, ClipboardList, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Brand } from '../../components/layout/AppLayout.jsx';
import { Avatar, Button, Segmented, TextInput } from '../../components/ui/index.js';
import { email, hasErrors, minLength, required, validate } from '../../utils/validation.js';

const DEMO_ACCOUNTS = [
  { role: 'trainer', name: 'Alex Morgan', email: 'trainer@fitcoach.app', label: 'Trainer · 6 students' },
  { role: 'student', name: 'Emma Carter', email: 'emma@fitcoach.app', label: 'Student · Fat loss' },
  { role: 'student', name: 'Daniel Reed', email: 'daniel@fitcoach.app', label: 'Student · Muscle gain' },
];

const FEATURES = [
  { icon: ClipboardList, title: 'Program builder', text: 'Custom workout splits per student' },
  { icon: Apple, title: 'Nutrition plans', text: 'Meals, foods and macros' },
  { icon: LineChart, title: 'Progress charts', text: 'Weight, measurements, adherence' },
  { icon: MessageSquare, title: 'Messaging', text: 'Chat with read receipts' },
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
      email: [required('Email is required'), email()],
      password: [required('Password is required'), minLength(6)],
    };
    if (mode === 'register') schema.name = [required('Full name is required'), minLength(2)];
    const found = validate(values, schema);
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    try {
      const u = mode === 'login' ? await login({ ...values, role }) : await register(values);
      toast.success(mode === 'login' ? `Welcome back, ${u.name.split(' ')[0]}!` : 'Trainer account created.');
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
      toast.success(`Signed in as ${u.name}`);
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
        <div className="stack" style={{ gap: 20 }}>
          <h1>
            Coach smarter. <br />
            Track <em>every rep</em> of progress.
          </h1>
          <p className="muted" style={{ maxWidth: 480, fontSize: 16 }}>
            One workspace for trainers and their students — programs, nutrition, measurements and messaging in sync.
          </p>
        </div>
        <div className="auth__features">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="auth__feature">
              <Icon size={20} />
              <div>
                <strong>{title}</strong>
                {text}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="auth__panel">
        <form className="auth__form" onSubmit={submit} noValidate>
          <div className="auth__mobile-brand">
            <Brand />
          </div>
          <div>
            <h2 style={{ fontSize: 26 }}>{mode === 'login' ? 'Sign in' : 'Create a trainer account'}</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              {mode === 'login' ? 'Choose your role and sign in to continue.' : 'Students are added by their trainer.'}
            </p>
          </div>

          {mode === 'login' && (
            <Segmented
              value={role}
              onChange={setRole}
              options={[
                { value: 'trainer', label: 'Trainer', icon: Dumbbell },
                { value: 'student', label: 'Student', icon: GraduationCap },
              ]}
            />
          )}

          {mode === 'register' && (
            <TextInput label="Full name" value={values.name} onChange={set('name')} error={errors.name} placeholder="Jordan Smith" autoComplete="name" />
          )}
          <TextInput
            label="Email"
            type="email"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <TextInput
            label="Password"
            type="password"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            placeholder="••••••••"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {formError && <div className="badge badge--danger badge--plain" style={{ height: 'auto', padding: '8px 12px', whiteSpace: 'normal' }}>{formError}</div>}

          <Button type="submit" block loading={busy} icon={mode === 'login' ? LogIn : UserPlus}>
            {mode === 'login' ? `Sign in as ${role}` : 'Create account'}
          </Button>

          <p className="text-sm muted" style={{ textAlign: 'center' }}>
            {mode === 'login' ? 'New trainer? ' : 'Already have an account? '}
            <button
              type="button"
              className="text-accent"
              style={{ background: 'none', border: 0, padding: 0, fontWeight: 600 }}
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setErrors({});
                setFormError('');
              }}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>

          {mode === 'login' && (
            <div className="demo-accounts">
              <div className="row-between">
                <span className="text-sm" style={{ fontWeight: 600 }}>Demo accounts</span>
                <span className="text-xs subtle row" style={{ gap: 4 }}>
                  <Mail size={12} /> password <Lock size={12} /> demo123
                </span>
              </div>
              {DEMO_ACCOUNTS.map((account) => (
                <button key={account.email} type="button" className="demo-account" onClick={() => signInWithDemo(account)} disabled={busy}>
                  <Avatar name={account.name} size={32} />
                  <div className="grow">
                    <div style={{ fontWeight: 600 }}>{account.name}</div>
                    <div className="text-xs subtle">{account.email}</div>
                  </div>
                  <span className="text-xs subtle">{account.label}</span>
                </button>
              ))}
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
