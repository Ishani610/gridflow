import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import linemen from '../../assets/images/linemen.webp';
import { ErrorNote } from '../../components/Feedback.jsx';
import { TextField } from '../../components/Fields.jsx';
import { useForm } from '../../hooks/useForm.js';
import { useTitle } from '../../hooks/useTitle.js';
import PublicLayout from '../../layouts/PublicLayout.jsx';
import { api } from '../../services/api.js';

export default function Contact() {
  useTitle('Contact');
  const { state } = useLocation();
  const [sent, setSent] = useState(false);
  const form = useForm({ name: '', email: state?.email ?? '', message: '' }, async (values) => { await api.contact(values); setSent(true); });
  return (
    <PublicLayout image={linemen} alt="Technicians repairing lines on a utility pole" title="Contact" script="write to us">
      <div className="split form-split">
        <div className="copy">
          <p className="lead">Questions about your account, or about how GridFlow works, are welcome here.</p>
          <p>For a power problem, please <Link to="/portal/report">report an outage</Link> instead. That way it goes straight to the operations desk and you can follow it.</p>
        </div>
        {sent ? (
          <div className="sent" role="status"><h2>Message received</h2><p>Thank you. The GridFlow team will read it and reply by email if an answer is needed.</p></div>
        ) : (
          <form className="form on-navy" onSubmit={form.onSubmit}>
            {form.message && <ErrorNote message={form.message} />}
            <TextField label="Name" autoComplete="name" required maxLength={100} {...form.field('name')} />
            <TextField label="Email" type="email" autoComplete="email" required maxLength={190} {...form.field('email')} />
            <TextField label="Message" multiline rows={6} required minLength={10} maxLength={2000} {...form.field('message')} />
            <button className="outline-btn" disabled={form.busy}>{form.busy ? 'Sending' : 'Send message'}</button>
          </form>
        )}
      </div>
    </PublicLayout>
  );
}
