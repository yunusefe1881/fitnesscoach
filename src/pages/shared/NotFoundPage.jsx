import { Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button, EmptyState } from '../../components/ui/index.js';

export default function NotFoundPage({ standalone = false }) {
  const { user } = useAuth();
  const content = (
    <EmptyState
      icon={Compass}
      title="Sayfa bulunamadı"
      description="Aradığınız sayfa mevcut değil veya taşınmış."
      action={<Button to={user ? `/${user.role}` : '/login'}>Panele git</Button>}
    />
  );
  return standalone ? <div className="page-loader">{content}</div> : content;
}
