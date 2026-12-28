import { useState } from 'react';
import { Empty, ErrorNote, Loading, SuccessNote } from '../../components/Feedback.jsx';
import { TextField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import { api } from '../../services/api.js';

const BLANK = { name: '', leadName: '', phone: '', area: '', isActive: true };

function TeamForm({ team, onSaved, onCancel }) {
  const form = useForm(team, async ({ id, name, leadName, phone, area, isActive }) => {
    await api.saveTeam({ id, name, leadName, phone, area, isActive });
    onSaved(`${name} has been saved.`);
  });
  return (
    <form className="form two-col team-form" onSubmit={form.onSubmit}>
      <h2 className="wide">{team.id ? `Edit ${team.name}` : 'New team'}</h2>
      {form.message && <ErrorNote message={form.message} />}
      <TextField label="Team name" required maxLength={100} {...form.field('name')} />
      <TextField label="Team lead" required maxLength={100} {...form.field('leadName')} />
      <TextField label="Phone" type="tel" required {...form.field('phone')} />
      <TextField label="Area covered" required maxLength={100} {...form.field('area')} />
      <label className="check wide"><input type="checkbox" checked={form.values.isActive} onChange={(e) => form.setValues((v) => ({ ...v, isActive: e.target.checked }))} /> Active, and can be assigned to complaints</label>
      <div className="actions wide"><button className="btn" disabled={form.busy}>{form.busy ? 'Saving' : 'Save team'}</button><button type="button" className="link" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

export default function Teams() {
  const { data, error, reload } = useFetch(api.teams);
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [done, setDone] = useState('');
  const [failed, setFailed] = useState('');
  const open = (team) => { setEditing(team); setDone(''); setFailed(''); setConfirming(null); };
  const saved = (message) => { setEditing(null); setDone(message); reload(); };
  const remove = async (team) => {
    setConfirming(null); setDone(''); setFailed('');
    try { await api.deleteTeam(team.id); setDone(`${team.name} has been deleted.`); reload(); } catch (e) { setFailed(e.message); }
  };
  return (
    <>
      <PageHead title="Maintenance teams" action={!editing && <button type="button" className="btn" onClick={() => open(BLANK)}>Add a team</button>} />
      {done && <SuccessNote>{done}</SuccessNote>}
      {failed && <ErrorNote message={failed} />}
      {error && <ErrorNote message={error.message} onRetry={reload} />}
      {editing && <TeamForm key={editing.id ?? 'new'} team={editing} onSaved={saved} onCancel={() => setEditing(null)} />}
      {!data && !error && <Loading />}
      {data && (data.teams.length === 0 ? <Empty title="No teams yet."><p>Add one before assigning complaints.</p></Empty> : (
        <div className="table-wrap"><table className="stack">
          <thead><tr><th>Team</th><th>Lead</th><th>Phone</th><th>Area</th><th>Open complaints</th><th>State</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{data.teams.map((t) => (
            <tr key={t.id}>
              <td data-label="Team">{t.name}</td><td data-label="Lead">{t.leadName}</td><td data-label="Phone">{t.phone}</td><td data-label="Area">{t.area}</td>
              <td data-label="Open complaints">{t.openComplaints}</td><td data-label="State">{t.isActive ? 'Active' : 'Inactive'}</td>
              <td className="row-actions">
                {confirming === t.id
                  ? <><button type="button" className="link danger" onClick={() => remove(t)}>Delete {t.name}</button><button type="button" className="link" onClick={() => setConfirming(null)}>Keep</button></>
                  : <><button type="button" className="link" aria-label={`Edit ${t.name}`} onClick={() => open(t)}>Edit</button><button type="button" className="link" aria-label={`Delete ${t.name}`} onClick={() => setConfirming(t.id)}>Delete</button></>}
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      ))}
    </>
  );
}
