import PageHead from '../../components/PageHead.jsx';
import PasswordForm from '../../components/PasswordForm.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';

export default function Account() {
  const { user } = useAuth();
  return <><PageHead title="Account">{user.name}, {user.email}</PageHead><div className="narrow"><PasswordForm /></div></>;
}
