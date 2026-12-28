import { useState } from 'react';
import { Link } from 'react-router-dom';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { Empty, ErrorNote, Loading } from '../../components/Feedback.jsx';
import { SelectField } from '../../components/Fields.jsx';
import PageHead from '../../components/PageHead.jsx';
import Pager from '../../components/Pager.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { options, STATUS } from '../../utils/labels.js';

export default function History() {
  const [query, setQuery] = useState({ status: '', page: 1 });
  const { data, error, reload } = useFetch(() => api.myComplaints(query), JSON.stringify(query));
  return (
    <>
      <PageHead title="Complaint history" action={<Link className="btn" to="/portal/report">Report a problem</Link>} />
      <div className="filters"><SelectField label="Status" placeholder="Any status" options={options(STATUS)} value={query.status} onChange={(e) => setQuery({ status: e.target.value, page: 1 })} /></div>
      {error && <ErrorNote message={error.message} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && (data.items.length ? <ComplaintTable items={data.items} /> : <Empty title={query.status ? 'No complaints have this status.' : 'You have not reported anything yet.'} />)}
      {data && <Pager {...data} onPage={(page) => setQuery((q) => ({ ...q, page }))} />}
    </>
  );
}
