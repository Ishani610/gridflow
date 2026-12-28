import { Link } from 'react-router-dom';
import { CATEGORY, formatDate } from '../utils/labels.js';
import { StatusTag } from './Status.jsx';

export default function ComplaintTable({ items, admin = false }) {
  return (
    <div className="table-wrap">
      <table className="stack">
        <thead><tr><th>Complaint ID</th>{admin && <th>Consumer</th>}<th>Category</th><th>Area</th><th>Submitted</th>{admin && <th>Team</th>}<th>Status</th></tr></thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <td data-label="Complaint ID"><Link className="ref" to={admin ? `/admin/complaints/${c.id}` : `/portal/complaints/${c.reference}`}>{c.reference}</Link></td>
              {admin && <td data-label="Consumer">{c.consumerName}</td>}
              <td data-label="Category">{CATEGORY[c.category]}</td>
              <td data-label="Area">{c.area}</td>
              <td data-label="Submitted">{formatDate(c.createdAt)}</td>
              {admin && <td data-label="Team">{c.teamName ?? 'Unassigned'}</td>}
              <td data-label="Status"><StatusTag status={c.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
