import { Link } from 'react-router-dom';
import dusk from '../../assets/images/substation-dusk.webp';
import technician from '../../assets/images/technician.webp';
import { useTitle } from '../../hooks/useTitle.js';
import PublicLayout from '../../layouts/PublicLayout.jsx';

export default function About() {
  useTitle('About');
  return (
    <PublicLayout image={dusk} alt="An electrical substation at dusk" title="About GridFlow" script="our story">
      <div className="split">
        <div className="copy">
          <p className="lead">When the power goes out, the hardest part is often not knowing whether anyone has noticed.</p>
          <p>GridFlow replaces unanswered calls and lost paperwork with one shared record. A consumer describes the problem once. The operations desk reviews it, assigns the right maintenance team and updates its status as work moves forward.</p>
          <p>The consumer sees each of those updates as it is recorded, together with any note the desk has left. Nothing depends on remembering to call back.</p>
          <p>Because every complaint keeps its area, category and resolution time, the same records show where the network is struggling and how quickly it is being put right.</p>
          <Link className="outline-btn" to="/services">See what we do</Link>
        </div>
        <figure className="framed"><img src={technician} alt="A technician in a lift working on an overhead line" loading="lazy" /></figure>
      </div>
    </PublicLayout>
  );
}
