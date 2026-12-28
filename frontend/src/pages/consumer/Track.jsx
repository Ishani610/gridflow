import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { ErrorNote } from '../../components/Feedback.jsx';
import { TextField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';

export default function Track() {
  const navigate = useNavigate();
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { data } = useFetch(() => api.myComplaints({ pageSize: 5 }));
  const find = async (event) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const { complaint } = await api.myComplaint(reference.trim());
      navigate(`/portal/complaints/${complaint.reference}`);
    } catch (e) { setError(e.fields?.reference ?? e.message); setBusy(false); }
  };
  return (
    <>
      <PageHead title="Track a complaint">Enter the ID you were given when you submitted it.</PageHead>
      {error && <ErrorNote message={error} />}
      <form className="inline-form" onSubmit={find}>
        <TextField label="Complaint ID" placeholder="GF-XXXXXXXX" required maxLength={20} autoComplete="off" spellCheck="false" value={reference} onChange={(e) => setReference(e.target.value)} />
        <button className="btn" disabled={busy}>{busy ? 'Searching' : 'Track'}</button>
      </form>
      {data?.items.length > 0 && <><div className="section-head"><h2>Your recent complaints</h2></div><ComplaintTable items={data.items} /></>}
    </>
  );
}
