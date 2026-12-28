import { Link, Navigate, useSearchParams } from 'react-router-dom';
import hero from '../../assets/images/hero.webp';
import dusk from '../../assets/images/substation-dusk.webp';
import { ErrorNote, Loading } from '../../components/Feedback.jsx';
import { TextField } from '../../components/Fields.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useForm } from '../../hooks/useForm.js';
import { useTitle } from '../../hooks/useTitle.js';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import { api } from '../../services/api.js';

/** Only paths inside the user's own area are followed after sign-in. */
export function destination(role, next) {
  const home = role === 'admin' ? '/admin' : '/portal';
  return next && (next === home || next.startsWith(`${home}/`)) && next !== '/admin/login' ? next : home;
}

export default function Login({ admin = false }) {
  useTitle(admin ? 'Administrator sign in' : 'Sign in');
  const { user, status, accept } = useAuth();
  const [params] = useSearchParams();
  const next = params.get('next');
  const form = useForm({ email: '', password: '' }, async (values) => { accept(await api.login(values, admin)); });
  if (status === 'checking') return <Loading page />;
  if (user) return <Navigate to={destination(user.role, next)} replace />;
  return (
    <AuthLayout key={String(admin)} image={admin ? dusk : hero} alt="" script={admin ? 'operations' : 'welcome back'} title={admin ? 'Administrator' : 'Sign in'}>
      <p className="auth-intro">{admin ? 'For GridFlow operations staff.' : next ? 'Sign in to continue. Your complaints are kept private to your account.' : 'Report a problem or follow one you have already reported.'}</p>
      <form className="form" onSubmit={form.onSubmit}>
        {form.message && <ErrorNote message={form.message} />}
        <TextField label="Email" type="email" autoComplete="username" required {...form.field('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" required {...form.field('password')} />
        <button className="btn" disabled={form.busy}>{form.busy ? 'Signing in' : 'Sign in'}</button>
      </form>
      {admin
        ? <p className="auth-alt">Reporting a problem at home? <Link to="/login">Consumer sign in</Link></p>
        : <p className="auth-alt">New to GridFlow? <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Create an account</Link></p>}
    </AuthLayout>
  );
}
