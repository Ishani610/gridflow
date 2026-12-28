import { Link } from 'react-router-dom';
import insulators from '../../assets/images/insulators.webp';
import linemen from '../../assets/images/linemen.webp';
import street from '../../assets/images/street.webp';
import transformer from '../../assets/images/transformer.webp';
import { useTitle } from '../../hooks/useTitle.js';
import PublicLayout from '../../layouts/PublicLayout.jsx';

const SERVICES = [
  { image: street, alt: 'Overhead lines above a narrow street', title: 'Outage reporting', to: '/portal/report', action: 'Report an outage',
    text: 'Tell us where the supply has failed and when it began. Your report is saved at once and given its own complaint ID.' },
  { image: transformer, alt: 'A pole-mounted distribution transformer', title: 'Faults and damage', to: '/portal/report', action: 'Report a fault',
    text: 'Voltage fluctuation, transformer faults and damaged equipment each have their own category, so the desk can send a team with the right skills.' },
  { image: linemen, alt: 'Technicians repairing lines on a utility pole', title: 'Complaint tracking', to: '/portal/track', action: 'Track a complaint',
    text: 'Enter your complaint ID to see its current status, the team assigned to it and every update since you reported it.' },
];

export default function Services() {
  useTitle('Services');
  return (
    <PublicLayout image={insulators} alt="Rows of insulators inside a substation" title="Services" script="what we do">
      <div className="services">
        {SERVICES.map((s) => (
          <section key={s.title}>
            <figure className="framed"><img src={s.image} alt={s.alt} loading="lazy" /></figure>
            <div className="copy"><h2>{s.title}</h2><p>{s.text}</p><Link className="outline-btn" to={s.to}>{s.action}</Link></div>
          </section>
        ))}
        <p className="safety"><strong>Fallen or sparking lines are an emergency.</strong> Keep well away, keep others away, and call your local emergency number before you report it here.</p>
      </div>
    </PublicLayout>
  );
}
