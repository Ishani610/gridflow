import { Link, useLocation } from 'react-router-dom';

const LINKS = [['Home', '/'], ['About', '/#about'], ['Services', '/services'], ['Contact', '/#contact']];

export default function SiteNav() {
  const { pathname, hash } = useLocation();
  const current = { '/about': '/#about', '/contact': '/#contact' }[pathname] ?? `${pathname}${pathname === '/' ? hash : ''}`;
  return (
    <nav className="site-nav" aria-label="Main">
      {LINKS.map(([label, to]) => <Link key={to} to={to} aria-current={to === current ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}
