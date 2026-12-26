import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function PageHeader({ title, description, actions, backTo, backLabel = 'Geri' }) {
  return (
    <div>
      {backTo && (
        <Link to={backTo} className="back-link">
          <ArrowLeft size={15} /> {backLabel}
        </Link>
      )}
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(({ value: v, label, icon: Icon, count }) => (
        <button key={v} role="tab" aria-selected={value === v} className={`tab ${value === v ? 'active' : ''}`} onClick={() => onChange(v)}>
          {Icon && <Icon size={16} />}
          {label}
          {count ? <span className="unread-pill">{count}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map(({ value: v, label, icon: Icon }) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'active' : ''} onClick={() => onChange(v)}>
          {Icon && <Icon size={15} />}
          {label}
        </button>
      ))}
    </div>
  );
}
