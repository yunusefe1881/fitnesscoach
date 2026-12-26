import { Link } from 'react-router-dom';

/** Renders a <button>, or a router link with the same look when `to` is given. */
export function Button({
  variant = 'primary',
  size,
  icon: Icon,
  iconOnly = false,
  loading = false,
  block = false,
  className = '',
  children,
  type = 'button',
  to,
  ...props
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'sm' && 'btn-sm',
    iconOnly && 'btn-icon',
    block && 'btn-block',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : Icon && <Icon size={18} />}
      {!iconOnly && children}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...props} disabled={loading || props.disabled}>
      {content}
    </button>
  );
}
