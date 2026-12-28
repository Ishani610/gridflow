import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { ErrorNote, Loading } from './Feedback.jsx';

export default function RequireRole({ role, children }) {
  const { user, status, restore } = useAuth();
  const { pathname } = useLocation();
  if (status === 'checking') return <Loading page />;
  if (status === 'error') return <div className="center-page"><ErrorNote message="We could not confirm your session." onRetry={restore} /></div>;
  if (!user) return <Navigate to={`${role === 'admin' ? '/admin/login' : '/login'}?next=${encodeURIComponent(pathname)}`} replace />;
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/portal'} replace />;
  return children;
}
