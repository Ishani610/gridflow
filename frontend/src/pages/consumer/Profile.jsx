import { useState } from 'react';
import { ErrorNote, SuccessNote } from '../../components/Feedback.jsx';
import { TextField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import PasswordForm from '../../components/PasswordForm.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useForm } from '../../hooks/useForm.js';
import { api } from '../../services/api.js';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const form = useForm({ name: user.name, phone: user.phone ?? '', accountRef: user.accountRef ?? '', address: user.address ?? '' }, async (values) => {
    setSaved(false);
    setUser((await api.updateProfile(values)).user);
    setSaved(true);
  });
  return (
    <>
      <PageHead title="Profile">These details fill in your next complaint form.</PageHead>
      <div className="detail">
        <form className="form" onSubmit={form.onSubmit}>
          <h2>Your details</h2>
          {form.message && <ErrorNote message={form.message} />}
          {saved && <SuccessNote>Your details have been saved.</SuccessNote>}
          <TextField label="Email" value={user.email} disabled hint="Used to sign in. It cannot be changed." />
          <TextField label="Full name" autoComplete="name" required maxLength={100} {...form.field('name')} />
          <TextField label="Phone" type="tel" autoComplete="tel" {...form.field('phone')} />
          <TextField label="Account reference" maxLength={40} {...form.field('accountRef')} />
          <TextField label="Address" autoComplete="street-address" maxLength={255} {...form.field('address')} />
          <button className="btn" disabled={form.busy}>{form.busy ? 'Saving' : 'Save details'}</button>
        </form>
        <PasswordForm />
      </div>
    </>
  );
}
