import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useForm } from '../hooks/useForm.js';
import { api, RequestError } from '../services/api.js';
import { ErrorNote, SuccessNote } from './Feedback.jsx';
import { TextField } from './Fields.jsx';

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };

export default function PasswordForm() {
  const { accept } = useAuth();
  const [saved, setSaved] = useState(false);
  const form = useForm(EMPTY, async ({ confirm, ...values }) => {
    setSaved(false);
    if (confirm !== values.newPassword) throw new RequestError('The two new passwords do not match.', 400, { confirm: 'Enter the same password again.' });
    accept(await api.changePassword(values));
    form.setValues(EMPTY);
    setSaved(true);
  });
  return (
    <form className="form" onSubmit={form.onSubmit}>
      <h2>Password</h2>
      {form.message && <ErrorNote message={form.message} />}
      {saved && <SuccessNote>Password changed. Other devices have been signed out.</SuccessNote>}
      <TextField label="Current password" type="password" autoComplete="current-password" required {...form.field('currentPassword')} />
      <TextField label="New password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." {...form.field('newPassword')} />
      <TextField label="Confirm new password" type="password" autoComplete="new-password" required {...form.field('confirm')} />
      <button className="btn btn-line" disabled={form.busy}>{form.busy ? 'Changing' : 'Change password'}</button>
    </form>
  );
}
