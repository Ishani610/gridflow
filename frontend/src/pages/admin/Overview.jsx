import { Link } from 'react-router-dom';
import { ChartFrame, DailyLine } from '../../components/Charts.jsx';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { Empty, ErrorNote, Loading } from '../../components/Feedback.jsx';
import Figures from '../../components/Figures.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { formatHours } from '../../utils/labels.js';

export default function Overview() {
  const { data, error, reload } = useFetch(async () => {
    const [analytics, pending] = await Promise.all([api.analytics(), api.complaints({ status: 'pending', pageSize: 6 })]);
    return { analytics, pending };
  });
  const a = data?.analytics;
  return (
    <>
      <PageHead title="Overview" />
      {error && <ErrorNote message={error.message} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data && (
        <>
          <Figures items={[
            { label: 'Total complaints', value: a.totals.total, to: '/admin/complaints' },
            { label: 'Pending', value: a.totals.pending, to: '/admin/complaints?status=pending' },
            { label: 'Assigned', value: a.totals.assigned, to: '/admin/complaints?status=assigned' },
            { label: 'In progress', value: a.totals.inProgress, to: '/admin/complaints?status=in_progress' },
            { label: 'Resolved', value: a.totals.resolved, to: '/admin/complaints?status=resolved' },
            { label: 'Average resolution', value: formatHours(a.resolution.avgHours), to: '/admin/analytics' },
          ]} />
          <div className="section-head"><h2>Waiting for review</h2>{data.pending.total > 6 && <Link to="/admin/complaints?status=pending">See all {data.pending.total}</Link>}</div>
          {data.pending.items.length ? <ComplaintTable admin items={data.pending.items} /> : <Empty title="Nothing is waiting for review." />}
          <ChartFrame title="Complaints per day" summary="Last 30 days" columns={['Day', 'Complaints']} rows={a.perDay.map((d) => [d.day, d.count])} empty={!a.perDay.some((d) => d.count) && 'No complaints in the last 30 days.'}>
            <DailyLine data={a.perDay} />
          </ChartFrame>
        </>
      )}
    </>
  );
}
