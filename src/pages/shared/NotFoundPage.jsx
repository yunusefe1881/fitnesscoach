import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Button, EmptyState } from '../../components/ui/index.js';

export default function NotFoundPage({ standalone = false }) {
  const { user } = useAuth();
  const content = (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for does not exist or has moved."
      action={<Link to={user ? `/${user.role}` : '/login'}><Button>Go to dashboard</Button></Link>}
    />
  );
  return standalone ? <div className="page-loader">{content}</div> : content;
}
