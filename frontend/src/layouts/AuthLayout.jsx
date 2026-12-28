import { Link } from 'react-router-dom';

export default function AuthLayout({ image, alt, script, title, children }) {
  return (
    <div className="auth">
      <div className="auth-photo"><img className="cover" src={image} alt={alt} /><span className="script" aria-hidden="true">{script}</span></div>
      <main className="auth-main">
        <Link className="wordmark" to="/">GridFlow</Link>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
