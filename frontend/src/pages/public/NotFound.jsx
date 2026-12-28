import { Link } from 'react-router-dom';
import dusk from '../../assets/images/substation-dusk.webp';
import { useTitle } from '../../hooks/useTitle.js';
import AuthLayout from '../../layouts/AuthLayout.jsx';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <AuthLayout image={dusk} alt="" script="lost the line" title="Page not found">
      <p className="auth-intro">There is nothing at this address.</p>
      <Link className="btn" to="/">Go to the home page</Link>
    </AuthLayout>
  );
}
