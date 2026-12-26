import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  Dumbbell,
  Apple,
  CalendarCheck,
  LineChart,
  LogOut,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { RestTimerProvider } from '../../context/RestTimerContext.jsx';
import { useQuery } from '../../hooks/useQuery.js';
import { getUnreadCount } from '../../services/messageService.js';
import { Avatar, Button } from '../ui/index.js';
import { ROLE_LABELS } from '../../constants.js';

/** `short` is the label used in the phone tab bar; `sidebarOnly` items are reached through the avatar there. */
const NAV = {
  trainer: [
    { to: '/trainer', label: 'Panel', icon: LayoutDashboard, end: true },
    { to: '/trainer/students', label: 'Öğrenciler', icon: Users },
    { to: '/trainer/messages', label: 'Mesajlar', icon: MessageSquare, badge: 'unread' },
    { to: '/trainer/settings', label: 'Ayarlar', icon: Settings },
  ],
  student: [
    { to: '/student', label: 'Bugün', icon: CalendarCheck, end: true },
    { to: '/student/workouts', label: 'Antrenmanlar', short: 'Antrenman', icon: Dumbbell },
    { to: '/student/nutrition', label: 'Beslenme', icon: Apple },
    { to: '/student/progress', label: 'Gelişim', icon: LineChart },
    { to: '/student/messages', label: 'Mesajlar', icon: MessageSquare, badge: 'unread' },
    { to: '/student/settings', label: 'Ayarlar', icon: Settings, sidebarOnly: true },
  ],
};

export function Brand() {
  return (
    <div className="brand">
      <span className="brand__logo">
        <Activity size={20} strokeWidth={2.6} />
      </span>
      FitCoach
    </div>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const unread = useQuery(() => getUnreadCount(user.id), [user.id]);
  const items = NAV[user.role];

  // A new page starts at the top, not at the previous page's scroll position.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unreadBadge = (badge) =>
    badge === 'unread' && unread.data > 0 && (
      <span className="nav-badge">
        {unread.data}
        <span className="sr-only"> okunmamış</span>
      </span>
    );

  return (
    <RestTimerProvider>
      <div className="app-shell">
        <aside className="sidebar">
          <Brand />
          <nav className="nav" aria-label="Ana menü">
            {items.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink key={to} to={to} end={end} className="nav-link">
                <Icon size={20} />
                {label}
                {unreadBadge(badge)}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar__user">
            <Avatar name={user.name} src={user.avatar} size={38} />
            <div className="grow">
              <div className="truncate" style={{ fontWeight: 600 }}>{user.name}</div>
              <div className="text-xs subtle">{ROLE_LABELS[user.role]}</div>
            </div>
            <Button variant="ghost" size="sm" iconOnly icon={LogOut} onClick={handleLogout} aria-label="Çıkış yap" title="Çıkış yap" />
          </div>
        </aside>

        <div className="main">
          <header className="topbar">
            <Brand />
            <Link to={`/${user.role}/settings`} className="topbar__account" aria-label="Hesap ve ayarlar">
              <Avatar name={user.name} src={user.avatar} size={36} />
            </Link>
          </header>
          <main className="page">
            <Outlet />
          </main>
        </div>

        <nav className="tabbar" aria-label="Ana menü">
          {items
            .filter((item) => !item.sidebarOnly)
            .map(({ to, label, short, icon: Icon, end, badge }) => (
              <NavLink key={to} to={to} end={end} className="tabbar__item">
                <span className="tabbar__icon">
                  <Icon size={22} />
                  {unreadBadge(badge)}
                </span>
                {short || label}
              </NavLink>
            ))}
        </nav>
      </div>
    </RestTimerProvider>
  );
}
