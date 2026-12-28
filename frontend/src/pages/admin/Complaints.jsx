import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { Empty, ErrorNote, Loading } from '../../components/Feedback.jsx';
import { SelectField, TextField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import Pager from '../../components/Pager.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { CATEGORY, options, STATUS } from '../../utils/labels.js';

const NAMES = ['reference', 'area', 'category', 'status', 'from', 'to'];

export default function Complaints() {
  // Filters live in the address, so a filtered list can be bookmarked and survives Back.
  const [params, setParams] = useSearchParams();
  const applied = Object.fromEntries(NAMES.map((n) => [n, params.get(n) ?? '']));
  const [draft, setDraft] = useState(applied);
  const key = params.toString();
  const { data, error, loading, reload } = useFetch(() => api.complaints({ ...applied, page: params.get('page') || 1 }), key);
  useEffect(() => { setDraft(Object.fromEntries(NAMES.map((n) => [n, params.get(n) ?? '']))); }, [params]);

  const apply = (values) => setParams(Object.fromEntries(Object.entries(values).filter(([, v]) => v)));
  const field = (name) => ({ value: draft[name], onChange: (e) => setDraft((d) => ({ ...d, [name]: e.target.value })) });
  const active = NAMES.some((n) => applied[n]);
  return (
    <>
      <PageHead title="Complaints">{data && `${data.total} ${data.total === 1 ? 'complaint' : 'complaints'}${active ? ' found' : ''}`}</PageHead>
      <form className="filters" onSubmit={(e) => { e.preventDefault(); apply(draft); }}>
        <TextField label="Complaint ID" maxLength={20} {...field('reference')} />
        <TextField label="Area" maxLength={100} {...field('area')} />
        <SelectField label="Category" placeholder="Any" options={options(CATEGORY)} {...field('category')} />
        <SelectField label="Status" placeholder="Any" options={[{ value: 'pending', label: 'Pending (not yet assigned)' }, ...options(STATUS)]} {...field('status')} />
        <TextField label="Submitted from" type="date" max={draft.to || undefined} {...field('from')} />
        <TextField label="Submitted to" type="date" min={draft.from || undefined} {...field('to')} />
        <div className="actions"><button className="btn" disabled={loading}>Search</button>{active && <button type="button" className="link" onClick={() => setParams({})}>Clear</button>}</div>
      </form>
      {error && <ErrorNote message={Object.values(error.fields ?? {})[0] ?? error.message} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && (data.items.length ? <ComplaintTable admin items={data.items} /> : <Empty title={active ? 'No complaints match these filters.' : 'No complaints have been submitted yet.'} />)}
      {data && <Pager {...data} onPage={(page) => setParams({ ...Object.fromEntries(params), page: String(page) })} />}
    </>
  );
}
