import { useEffect, useState } from 'react';

export function Loading({ page = false }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setSlow(true), 5000); return () => clearTimeout(timer); }, []);
  return (
    <div className={page ? 'center-page' : 'loading'} role="status">
      <p>Loading{slow && '. The server is waking up, which can take about a minute.'}</p>
    </div>
  );
}

export function ErrorNote({ message, onRetry }) {
  return (
    <div className="note note-error" role="alert">
      <p>{message}</p>
      {onRetry && <button type="button" className="link" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export const SuccessNote = ({ children }) => <div className="note note-ok" role="status">{children}</div>;

export function Empty({ title, children }) {
  return <div className="empty"><p className="empty-title">{title}</p>{children}</div>;
}
