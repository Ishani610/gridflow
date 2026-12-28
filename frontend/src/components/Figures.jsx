import { Link } from 'react-router-dom';

/** A plain row of headline numbers, divided by hairlines rather than boxed. */
export default function Figures({ items }) {
  return (
    <dl className="figures">
      {items.map(({ label, value, to }) => (
        <div key={label}><dt>{label}</dt><dd>{to ? <Link to={to} aria-label={`${label}: ${value}. View them.`}>{value}</Link> : value}</dd></div>
      ))}
    </dl>
  );
}
