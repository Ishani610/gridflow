import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import hero from '../../assets/images/hero.webp';
import linemen from '../../assets/images/linemen.webp';
import street from '../../assets/images/street.webp';
import dusk from '../../assets/images/substation-dusk.webp';
import tower from '../../assets/images/substation-tower.webp';
import { Chevron, LoopLine, RibbonLine } from '../../components/Decor.jsx';
import SiteFooter from '../../components/SiteFooter.jsx';
import SiteNav from '../../components/SiteNav.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { api } from '../../services/api.js';

const SCENES = [
  { src: street, alt: 'A narrow street beneath a web of overhead power lines' },
  { src: dusk, alt: 'An electrical substation at dusk' },
  { src: linemen, alt: 'Two technicians repairing lines at the top of a utility pole' },
];

export default function Landing() {
  useTitle('');
  const [scene, setScene] = useState(0);
  const move = (step) => setScene((s) => (s + step + SCENES.length) % SCENES.length);
  // Free hosting sleeps when idle, so wake the API before the visitor needs it.
  useEffect(() => { api.wake(); }, []);

  return (
    <div className="site">
      <main className="landing">
        <section className="hero">
          <img className="cover" src={hero} alt="A blue corner building beneath crossing electricity lines" fetchPriority="high" />
          <SiteNav />
          <div className="hero-title">
            <h1>Powering every <br /><span className="second">connection</span></h1>
            <span className="script" aria-hidden="true">connection</span>
            <p>Reliable electricity distribution, from the substation to your street.</p>
          </div>
        </section>

        <section className="about" id="about">
          <RibbonLine className="about-line" />
          <span className="script about-script" aria-hidden="true">hello</span>
          <figure className="framed about-photo"><img src={tower} alt="A substation's steel framework in front of an apartment block" /></figure>
          <div className="about-text">
            <h2 className="sr-only">About GridFlow</h2>
            <blockquote>
              GridFlow brings the people who use electricity and the crews who keep it running onto one line. Report an outage,
              a flickering supply or a damaged transformer in minutes, and follow your complaint from the moment it is received
              to the moment the lights return. Every report reaches the right maintenance team, every update is recorded, and
              nobody is left wondering in the dark.”
            </blockquote>
            <Link className="outline-btn" to="/about">Read more</Link>
          </div>
        </section>

        <section className="cta" aria-label="Report or track an outage">
          {SCENES.map((s, i) => <img key={s.src} className={`cover ${i === scene ? 'on' : ''}`} src={s.src} alt={i === scene ? s.alt : ''} aria-hidden={i !== scene} />)}
          <h2 className="script cta-script"><span>stay connected.</span> <span>keep powering forward.</span></h2>
          <LoopLine className="cta-line" />
          <button type="button" className="arrow prev" onClick={() => move(-1)} aria-label="Previous photograph"><Chevron /></button>
          <button type="button" className="arrow next" onClick={() => move(1)} aria-label="Next photograph"><Chevron flip /></button>
          <div className="cta-actions">
            <Link className="outline-btn large" to="/portal/report">Report an outage</Link>
            <Link className="outline-btn" to="/portal/track">Track your complaint</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
