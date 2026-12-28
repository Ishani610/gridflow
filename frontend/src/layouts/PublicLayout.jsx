import SiteFooter from '../components/SiteFooter.jsx';
import SiteNav from '../components/SiteNav.jsx';

/** Interior public pages: a photographic band, then text on navy, then the shared footer. */
export default function PublicLayout({ image, alt, title, script, children }) {
  return (
    <div className="site">
      <main className="page">
        <header className="page-band">
          <img className="cover" src={image} alt={alt} />
          <SiteNav />
          <h1>{title}<span className="script" aria-hidden="true">{script}</span></h1>
        </header>
        <div className="page-body">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
