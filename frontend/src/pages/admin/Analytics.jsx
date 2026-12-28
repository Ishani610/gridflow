import { Bars, ChartFrame, SERIES } from '../../components/Charts.jsx';
import { Empty, ErrorNote, Loading } from '../../components/Feedback.jsx';
import Figures from '../../components/Figures.jsx';
import PageHead from '../../components/PageHead.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { CATEGORY, formatHours, STATUS } from '../../utils/labels.js';

const TOP = 10;

export default function Analytics() {
  const { data, error, reload } = useFetch(api.analytics);
  if (!data) return <><PageHead title="Analytics" />{error ? <ErrorNote message={error.message} onRetry={reload} /> : <Loading />}</>;
  if (!data.totals.total) return <><PageHead title="Analytics" /><Empty title="There are no complaints to analyse yet." /></>;

  const areas = data.byArea.map((a) => ({ ...a, closed: a.total - a.open }));
  const slowest = areas.filter((a) => a.avgHours != null).sort((x, y) => y.avgHours - x.avgHours);
  const named = (rows) => rows.map((r) => ({ ...r, label: CATEGORY[r.category] }));
  const none = data.resolution.resolved === 0 && 'No complaints have been resolved yet.';
  const top = (list) => (list.length > TOP ? `Showing the top ${TOP} of ${list.length} areas.` : undefined);
  return (
    <>
      <PageHead title="Analytics">Calculated from {data.totals.total} stored {data.totals.total === 1 ? 'complaint' : 'complaints'}.</PageHead>
      <Figures items={[
        { label: 'Resolved', value: data.resolution.resolved },
        { label: 'Average resolution', value: formatHours(data.resolution.avgHours) },
        { label: 'Fastest', value: formatHours(data.resolution.fastestHours) },
        { label: 'Slowest', value: formatHours(data.resolution.slowestHours) },
      ]} />
      <div className="charts">
        <ChartFrame title="Complaints by area" summary={top(areas)} columns={['Area', 'Open', 'Closed', 'Total']} rows={areas.map((a) => [a.area, a.open, a.closed, a.total])}>
          <Bars data={areas.slice(0, TOP)} labelKey="area" series={[{ key: 'open', name: 'Open', color: SERIES.rust }, { key: 'closed', name: 'Closed', color: SERIES.blue }]} />
        </ChartFrame>
        <ChartFrame title="Average resolution time by area" summary={top(slowest) ?? 'Hours from submission to resolution'} columns={['Area', 'Average hours', 'Resolved']} rows={slowest.map((a) => [a.area, a.avgHours, a.resolved])} empty={none}>
          <Bars data={slowest.slice(0, TOP)} labelKey="area" series={[{ key: 'avgHours', name: 'Average', color: SERIES.blue }]} format={(v) => `${v} h`} />
        </ChartFrame>
        <ChartFrame title="Complaints by category" columns={['Category', 'Complaints']} rows={data.byCategory.map((c) => [CATEGORY[c.category], c.count])}>
          <Bars data={named(data.byCategory)} labelKey="label" series={[{ key: 'count', name: 'Complaints', color: SERIES.blue }]} />
        </ChartFrame>
        <ChartFrame title="Average resolution time by category" summary="Hours from submission to resolution" columns={['Category', 'Average hours', 'Resolved']} rows={data.resolutionByCategory.map((c) => [CATEGORY[c.category], c.avgHours, c.resolved])} empty={none}>
          <Bars data={named(data.resolutionByCategory)} labelKey="label" series={[{ key: 'avgHours', name: 'Average', color: SERIES.blue }]} format={(v) => `${v} h`} />
        </ChartFrame>
        <ChartFrame title="How long repairs take" summary="Resolved complaints by time taken" columns={['Time taken', 'Complaints']} rows={data.resolutionSpread.map((s) => [s.label, s.count])} empty={none}>
          <Bars data={data.resolutionSpread} labelKey="label" labelWidth={100} series={[{ key: 'count', name: 'Complaints', color: SERIES.blue }]} />
        </ChartFrame>
        <ChartFrame title="Complaints by status" columns={['Status', 'Complaints']} rows={data.byStatus.map((s) => [STATUS[s.status], s.count])}>
          <Bars data={data.byStatus.map((s) => ({ ...s, label: STATUS[s.status] }))} labelKey="label" labelWidth={110} series={[{ key: 'count', name: 'Complaints', color: SERIES.blue }]} />
        </ChartFrame>
      </div>
    </>
  );
}
