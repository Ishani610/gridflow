import { Suspense } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { LoopLine } from '../components/Decor.jsx';
import { Loading } from '../components/Feedback.jsx';
import { token } from '../services/api.js';

const CONSUMER = [['/portal', 'Dashboard'], ['/portal/report', 'Report'], ['/portal/track', 'Track'], ['/portal/complaints', 'History'], ['/portal/profile', 'Profile']];
const ADMIN = [['/admin', 'Overview'], ['/admin/complaints', 'Complaints'], ['/admin/teams', 'Teams'], ['/admin/analytics', 'Analytics'], ['/admin/messages', 'Messages'], ['/admin/account', 'Account']];

export default function PortalLayout({ admin = false }) {
  // A full page load drops everything held in memory about this account.
  const leave = () => { token.clear(); window.location.assign('/'); };
  return (
    <div className="portal">
      <header className="portal-head">
        <div className="portal-bar">
          <Link className="wordmark" to="/">GridFlow{admin && <small>Operations</small>}</Link>
          <nav aria-label={admin ? 'Administrator' : 'Consumer'}>
            {(admin ? ADMIN : CONSUMER).map(([to, label]) => <NavLink key={to} to={to} end={to === '/admin' || to === '/portal'}>{label}</NavLink>)}
          </nav>
          <button type="button" className="sign-out" onClick={leave}>Sign out</button>
        </div>
        <LoopLine />
      </header>
      <main className="portal-main"><Suspense fallback={<Loading />}><Outlet /></Suspense></main>
    </div>
  );
}
