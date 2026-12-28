import { useId } from 'react';

function Shell({ id, label, hint, error, className = '', children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="hint" id={`${id}-help`}>{hint}</p>}
      {error && <p className="error" id={`${id}-help`}>{error}</p>}
    </div>
  );
}
const aria = (id, hint, error) => ({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': hint || error ? `${id}-help` : undefined });

export function TextField({ label, hint, error, className, multiline, ...input }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return <Shell {...{ id, label, hint, error, className }}><Tag {...aria(id, hint, error)} {...input} /></Shell>;
}

export function SelectField({ label, hint, error, className, options, placeholder, ...select }) {
  const id = useId();
  return (
    <Shell {...{ id, label, hint, error, className }}>
      <select {...aria(id, hint, error)} {...select}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Shell>
  );
}
