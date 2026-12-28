import { Link } from 'react-router-dom';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { Empty, ErrorNote, Loading } from '../../components/Feedback.jsx';
import Figures from '../../components/Figures.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, error, reload } = useFetch(() => api.myComplaints({ pageSize: 5 }));
  const count = (...statuses) => data.counts.filter((c) => statuses.includes(c.status)).reduce((n, c) => n + c.count, 0);
  return (
    <>
      <PageHead title="Dashboard" action={<Link className="btn" to="/portal/report">Report a problem</Link>}>Signed in as {user.name}.</PageHead>
      {error && <ErrorNote message={error.message} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && (
        <>
          <Figures items={[
            { label: 'All complaints', value: data.total },
            { label: 'Waiting for review', value: count('submitted', 'under_review') },
            { label: 'Being repaired', value: count('assigned', 'in_progress') },
            { label: 'Resolved', value: count('resolved') },
          ]} />
          <div className="section-head"><h2>Latest complaints</h2>{data.total > 5 && <Link to="/portal/complaints">See all {data.total}</Link>}</div>
          {data.items.length ? <ComplaintTable items={data.items} /> : <Empty title="You have not reported anything yet."><p>When you do, its progress will appear here.</p></Empty>}
        </>
      )}
    </>
  );
}
