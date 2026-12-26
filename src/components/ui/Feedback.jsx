import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title, description, action, compact = false }) {
  return (
    <div className={`empty-state ${compact ? 'empty-state--compact' : ''}`}>
      <div className="empty-state__icon">
        <Icon size={24} />
      </div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Loader() {
  return (
    <div className="page-loader">
      <div className="spinner" />
    </div>
  );
}

export function ErrorState({ error }) {
  return <EmptyState title="Bir şeyler ters gitti" description={error?.message || String(error)} />;
}

/** Renders loader / error / children for a useQuery result. */
export function QueryBoundary({ query, children }) {
  if (query.loading && query.data === undefined) return <Loader />;
  if (query.error) return <ErrorState error={query.error} />;
  return children(query.data);
}
