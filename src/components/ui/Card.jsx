export function Card({ className = '', flush = false, interactive = false, as: Tag = 'section', children, ...props }) {
  const classes = ['card', flush && 'card--flush', interactive && 'card--interactive', className].filter(Boolean).join(' ');
  return (
    <Tag className={classes} {...props}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, subtitle, icon: Icon, action }) {
  return (
    <div className="card__header">
      <div className="grow">
        <h3 className="card__title">
          {Icon && <Icon size={17} />}
          {title}
        </h3>
        {subtitle && <p className="card__subtitle">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className = '', children }) {
  return <div className={`card__body ${className}`}>{children}</div>;
}
