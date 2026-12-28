import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import pole from '../assets/images/pole.webp';
import { SOCIAL } from '../utils/social.js';
import { InstagramIcon, LoopLine, PinterestIcon } from './Decor.jsx';

export default function SiteFooter() {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const start = (event) => { event.preventDefault(); navigate('/contact', { state: { email } }); };
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">
        <h2 className="footer-title"><span>Stay connected</span><span className="script" aria-hidden="true">stay connected</span></h2>
        <form className="email-box" onSubmit={start}>
          <input type="email" required maxLength={190} aria-label="Your email, to start a message to GridFlow" placeholder="Your email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit">Write to us</button>
        </form>
        <nav className="footer-nav" aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/services">Services</Link>
          <Link to="/portal/report">Report an outage</Link>
          <Link to="/portal/track">Track a complaint</Link>
          <Link to="/login">Consumer sign in</Link>
          <Link to="/admin/login">Administrator</Link>
        </nav>
        <figure className="framed footer-photo"><img src={pole} alt="Distribution lines meeting at a concrete pole against a blue sky" loading="lazy" /></figure>
        <LoopLine className="footer-line" />
      </div>
      <div className="footer-strip">
        <p>Follow us on social
          <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>
          <a href={SOCIAL.pinterest} target="_blank" rel="noreferrer" aria-label="Pinterest"><PinterestIcon /></a>
        </p>
        <p>© {new Date().getFullYear()} GridFlow</p>
      </div>
    </footer>
  );
}
