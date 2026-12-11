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
  return (
    <button type={type} className={classes} {...props} disabled={loading || props.disabled}>
      {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : Icon && <Icon size={size === 'sm' ? 15 : 17} />}
      {!iconOnly && children}
    </button>
  );
}
