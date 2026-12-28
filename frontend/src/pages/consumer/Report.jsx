import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorNote } from '../../components/Feedback.jsx';
import { SelectField, TextField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useForm } from '../../hooks/useForm.js';
import { api, RequestError } from '../../services/api.js';
import { CATEGORY, localInputValue, options } from '../../utils/labels.js';

export default function Report() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(null);
  const form = useForm({
    consumerName: user.name, accountRef: user.accountRef ?? '', location: user.address ?? '', area: '', category: '', description: '', incidentAt: localInputValue(),
  }, async (values) => {
    const when = new Date(values.incidentAt);
    if (Number.isNaN(when.getTime())) throw new RequestError('Please check the highlighted fields.', 400, { incidentAt: 'Enter the date and time of the incident.' });
    setSaved((await api.submitComplaint({ ...values, incidentAt: when.toISOString() })).complaint);
    window.scrollTo(0, 0);
  });

  if (saved) {
    return (
      <>
        <PageHead title="Complaint submitted" />
        <div className="receipt" role="status">
          <p>Your complaint ID is</p>
          <p className="receipt-ref">{saved.reference}</p>
          <p>The operations desk will review it next. You can follow every update from your account.</p>
          <div className="actions"><Link className="btn" to={`/portal/complaints/${saved.reference}`}>View this complaint</Link><Link to="/portal">Back to dashboard</Link></div>
        </div>
      </>
    );
  }
  return (
    <>
      <PageHead title="Report a problem">Near a fallen or sparking line? Keep away and call your local emergency number first.</PageHead>
      <form className="form two-col" onSubmit={form.onSubmit}>
        {form.message && <ErrorNote message={form.message} />}
        <TextField label="Consumer name" autoComplete="name" required maxLength={100} {...form.field('consumerName')} />
        <TextField label="Consumer or account reference" hint="Printed on your electricity bill." required maxLength={40} {...form.field('accountRef')} />
        <TextField label="Location" hint="Building and street, or a nearby landmark." required maxLength={255} {...form.field('location')} />
        <TextField label="Area or locality" required maxLength={100} {...form.field('area')} />
        <SelectField label="Category" placeholder="Choose a category" options={options(CATEGORY)} required {...form.field('category')} />
        <TextField label="Date and time of incident" type="datetime-local" max={localInputValue()} required {...form.field('incidentAt')} />
        <TextField className="wide" label="Describe the problem" multiline rows={6} required minLength={10} maxLength={2000} {...form.field('description')} />
        <button className="btn wide" disabled={form.busy}>{form.busy ? 'Submitting' : 'Submit complaint'}</button>
      </form>
    </>
  );
}
