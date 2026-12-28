import { useTitle } from '../hooks/useTitle.js';

export default function PageHead({ title, children, action }) {
  useTitle(title);
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{children && <p>{children}</p>}</div>
      {action}
    </div>
  );
}
