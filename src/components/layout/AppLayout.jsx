import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  Dumbbell,
  Apple,
  LineChart,
  LogOut,
  Menu,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getUnreadCount } from '../../services/messageService.js';
import { Avatar, Button } from '../ui/index.js';
import { ROLE_LABELS } from '../../constants.js';
import { formatDate } from '../../utils/date.js';

const NAV = {
  trainer: [
    { to: '/trainer', label: 'Panel', icon: LayoutDashboard, end: true },
    { to: '/trainer/students', label: 'Öğrenciler', icon: Users },
    { to: '/trainer/messages', label: 'Mesajlar', icon: MessageSquare, badge: 'unread' },
    { to: '/trainer/settings', label: 'Ayarlar', icon: Settings },
  ],
  student: [
    { to: '/student', label: 'Panel', icon: LayoutDashboard, end: true },
    { to: '/student/workouts', label: 'Antrenmanlar', icon: Dumbbell },
    { to: '/student/nutrition', label: 'Beslenme', icon: Apple },
    { to: '/student/progress', label: 'Gelişim', icon: LineChart },
    { to: '/student/messages', label: 'Mesajlar', icon: MessageSquare, badge: 'unread' },
    { to: '/student/settings', label: 'Ayarlar', icon: Settings },
  ],
};

export function Brand() {
  return (
    <div className="brand">
      <span className="brand__logo">
        <Activity size={20} strokeWidth={2.6} />
      </span>
      <span>
        FitCoach
        <span className="brand__sub">Eğitmen platformu</span>
      </span>
    </div>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const unread = useQuery(() => getUnreadCount(user.id), [user.id]);

  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Brand />
        <nav className="nav" aria-label="Ana menü">
          <span className="nav__label">{user.role === 'trainer' ? 'Eğitmen alanı' : 'Antrenmanım'}</span>
          {NAV[user.role].map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className="nav-link">
              <Icon size={18} />
              {label}
              {badge === 'unread' && unread.data > 0 && <span className="nav-link__badge">{unread.data}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__user">
          <Avatar name={user.name} src={user.avatar} size={36} />
          <div className="grow">
            <div className="truncate" style={{ fontWeight: 600 }}>{user.name}</div>
            <div className="text-xs subtle">{ROLE_LABELS[user.role]}</div>
          </div>
          <Button variant="ghost" size="sm" iconOnly icon={LogOut} onClick={handleLogout} aria-label="Çıkış yap" title="Çıkış yap" />
        </div>
      </aside>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <Button variant="ghost" iconOnly icon={Menu} className="topbar__menu" onClick={() => setOpen(true)} aria-label="Menüyü aç" />
          <span className="topbar__date">{formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <div style={{ marginLeft: 'auto' }} className="row">
            <Button
              variant="ghost"
              iconOnly
              icon={MessageSquare}
              onClick={() => navigate(`/${user.role}/messages`)}
              aria-label="Mesajlar"
              title={unread.data ? `${unread.data} okunmamış mesaj` : 'Mesajlar'}
              style={{ position: 'relative' }}
            />
            <Avatar name={user.name} src={user.avatar} size={34} />
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
