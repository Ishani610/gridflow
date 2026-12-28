import { formatDateTime, STATUS } from '../utils/labels.js';

export const StatusTag = ({ status }) => <span className={`status status-${status}`}>{STATUS[status]}</span>;

export function Timeline({ history }) {
  return (
    <ol className="timeline">
      {history.map((entry) => (
        <li key={entry.id} className={`status-${entry.toStatus}`}>
          <strong>{entry.fromStatus === entry.toStatus ? 'Team changed' : STATUS[entry.toStatus]}</strong>
          <time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}{entry.changedBy && `, ${entry.changedBy}`}</time>
          {entry.note && <p>{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
}

export function ComplaintFacts({ complaint, rows = [] }) {
  const all = [
    ['Consumer', complaint.consumerName], ['Account reference', complaint.accountRef], ['Location', complaint.location], ['Area', complaint.area],
    ['Incident', formatDateTime(complaint.incidentAt)], ['Submitted', formatDateTime(complaint.createdAt)],
    ['Maintenance team', complaint.teamName ?? 'Not assigned yet'], ...(complaint.resolvedAt ? [['Resolved', formatDateTime(complaint.resolvedAt)]] : []), ...rows,
  ];
  return (
    <>
      <dl className="facts">{all.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
      <h2>Description</h2>
      <p className="prose">{complaint.description}</p>
    </>
  );
}
