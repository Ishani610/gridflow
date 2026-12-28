import { Link, Navigate, useSearchParams } from 'react-router-dom';
import street from '../../assets/images/street.webp';
import { ErrorNote, Loading } from '../../components/Feedback.jsx';
import { TextField } from '../../components/Fields.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useForm } from '../../hooks/useForm.js';
import { useTitle } from '../../hooks/useTitle.js';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import { api, RequestError } from '../../services/api.js';
import { destination } from './Login.jsx';

export default function Register() {
  useTitle('Create an account');
  const { user, status, accept } = useAuth();
  const [params] = useSearchParams();
  const next = params.get('next');
  const form = useForm({ name: '', email: '', phone: '', accountRef: '', password: '', confirm: '' }, async ({ confirm, ...values }) => {
    if (confirm !== values.password) throw new RequestError('The two passwords do not match.', 400, { confirm: 'Enter the same password again.' });
    accept(await api.register(values));
  });
  if (status === 'checking') return <Loading page />;
  if (user) return <Navigate to={destination(user.role, next)} replace />;
  return (
    <AuthLayout image={street} alt="" script="join us" title="Create an account">
      <form className="form two-col" onSubmit={form.onSubmit}>
        {form.message && <ErrorNote message={form.message} />}
        <TextField className="wide" label="Full name" autoComplete="name" required maxLength={100} {...form.field('name')} />
        <TextField className="wide" label="Email" type="email" autoComplete="username" required maxLength={190} {...form.field('email')} />
        <TextField label="Phone (optional)" type="tel" autoComplete="tel" {...form.field('phone')} />
        <TextField label="Account reference (optional)" hint="Printed on your electricity bill." {...form.field('accountRef')} />
        <TextField label="Password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." {...form.field('password')} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" required {...form.field('confirm')} />
        <button className="btn wide" disabled={form.busy}>{form.busy ? 'Creating account' : 'Create account'}</button>
      </form>
      <p className="auth-alt">Already registered? <Link to={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Sign in</Link></p>
    </AuthLayout>
  );
}
