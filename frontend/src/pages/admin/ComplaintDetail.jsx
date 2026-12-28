import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorNote, Loading, SuccessNote } from '../../components/Feedback.jsx';
import { SelectField, TextField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import { ComplaintFacts, StatusTag, Timeline } from '../../components/Status.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import { CATEGORY, formatDateTime, STATUS } from '../../utils/labels.js';

function StatusForm({ complaint, onSaved }) {
  const form = useForm({ status: '', note: '' }, async (values) => {
    const saved = (await api.setStatus(complaint.id, values)).complaint;
    onSaved(saved, `Status changed to ${STATUS[saved.status]}.`);
  });
  return (
    <form className="form" onSubmit={form.onSubmit}>
      <h2>Update status</h2>
      {form.message && <ErrorNote message={form.message} />}
      <SelectField label="New status" placeholder="Choose a status" required options={complaint.nextStatuses.map((s) => ({ value: s, label: STATUS[s] }))} {...form.field('status')} />
      <TextField label={form.values.status === 'rejected' ? 'Reason' : 'Note (optional)'} hint="The consumer can read this." multiline rows={3} maxLength={500} required={form.values.status === 'rejected'} {...form.field('note')} />
      <button className="btn" disabled={form.busy}>{form.busy ? 'Saving' : 'Update status'}</button>
    </form>
  );
}

function AssignForm({ complaint, teams, onSaved }) {
  const form = useForm({ teamId: '', note: '' }, async (values) => {
    const saved = (await api.assign(complaint.id, values)).complaint;
    onSaved(saved, `Assigned to ${saved.teamName}.`);
  });
  const choices = teams.filter((t) => t.isActive && t.id !== complaint.teamId);
  return (
    <form className="form" onSubmit={form.onSubmit}>
      <h2>{complaint.teamId ? 'Change team' : 'Assign a team'}</h2>
      {form.message && <ErrorNote message={form.message} />}
      {choices.length === 0 ? <p>No other active teams. <Link to="/admin/teams">Manage teams</Link></p> : (
        <>
          <SelectField label="Maintenance team" placeholder="Choose a team" required options={choices.map((t) => ({ value: t.id, label: `${t.name} (${t.area}, ${t.openComplaints} open)` }))} {...form.field('teamId')} />
          <TextField label="Note (optional)" hint="The consumer can read this." maxLength={400} {...form.field('note')} />
          <button className="btn" disabled={form.busy}>{form.busy ? 'Assigning' : 'Assign team'}</button>
        </>
      )}
    </form>
  );
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const [done, setDone] = useState('');
  const { data, error, reload, setData } = useFetch(async () => {
    const [{ complaint }, { teams }] = await Promise.all([api.complaint(id), api.teams()]);
    return { complaint, teams };
  }, id);
  const complaint = data?.complaint;
  const saved = (next, message) => { setData({ ...data, complaint: next }); setDone(message); };
  const version = complaint && `${complaint.status}-${complaint.history.length}`;
  return (
    <>
      <Link className="back" to="/admin/complaints">All complaints</Link>
      <PageHead title={complaint?.reference ?? 'Complaint'}>{complaint && <>{CATEGORY[complaint.category]} <StatusTag status={complaint.status} /></>}</PageHead>
      {error && <ErrorNote message={error.message} onRetry={error.status === 404 ? undefined : reload} />}
      {!data && !error && <Loading />}
      {done && <SuccessNote>{done}</SuccessNote>}
      {complaint && (
        <div className="detail">
          <section>
            <ComplaintFacts complaint={complaint} />
            <h2>Progress</h2>
            <Timeline history={complaint.history} />
            {complaint.assignments.length > 0 && (
              <><h2>Assignments</h2><ul className="plain">{complaint.assignments.map((a) => (
                <li key={a.id}>{a.teamName}, from {formatDateTime(a.assignedAt)}{a.endedAt ? ` to ${formatDateTime(a.endedAt)}` : ' (current)'}</li>
              ))}</ul></>
            )}
          </section>
          <section className="work">
            {complaint.canAssign && <AssignForm key={`a-${version}`} complaint={complaint} teams={data.teams} onSaved={saved} />}
            <StatusForm key={`s-${version}`} complaint={complaint} onSaved={saved} />
          </section>
        </div>
      )}
    </>
  );
}
