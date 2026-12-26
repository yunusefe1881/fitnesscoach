import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { colorFromString, formatNumber, initials } from '../../utils/format.js';
import { STUDENT_STATUSES } from '../../constants.js';

export function Badge({ tone = 'neutral', plain = false, children }) {
  return <span className={`badge badge--${tone} ${plain ? 'badge--plain' : ''}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  const s = STUDENT_STATUSES.find((x) => x.value === status) || { label: status, tone: 'neutral' };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function Avatar({ name = '', src, size = 40, online = false }) {
  return (
    <div
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.38, background: src ? 'var(--surface-3)' : colorFromString(name) }}
      aria-label={name}
    >
      {src ? <img src={src} alt={name} /> : initials(name)}
      {online && <span className="avatar__dot" />}
    </div>
  );
}

export function ProgressBar({ value = 0, size, tone, label }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`progress ${size === 'sm' ? 'progress--sm' : ''} ${tone ? `progress--${tone}` : ''}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="progress__bar" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressRing({ value = 0, size = 96, stroke = 9, label, sublabel }) {
  const pct = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`%${pct} ${sublabel || ''}`}>
      <svg width={size} height={size}>
        <circle className="ring__track" cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} />
        <circle
          className="ring__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
        />
      </svg>
      <div className="ring__label">
        <strong>{label ?? `%${pct}`}</strong>
        {sublabel && <span>{sublabel}</span>}
      </div>
    </div>
  );
}

export function StatCard({ label, value, meta, icon: Icon, tone }) {
  return (
    <div className="card stat-card">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon && (
          <span className={`stat-card__icon ${tone ? `stat-card__icon--${tone}` : ''}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="stat-card__value">{value}</div>
      {meta && <div className="stat-card__meta">{meta}</div>}
    </div>
  );
}

/** Change indicator. Direction only — no good/bad judgement baked in. */
export function Delta({ value, unit = '', decimals = 1 }) {
  if (value == null || Number.isNaN(value)) return <span className="delta delta--flat">—</span>;
  const rounded = Number(value.toFixed(decimals));
  const dir = rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'flat';
  const Icon = dir === 'up' ? ArrowUpRight : dir === 'down' ? ArrowDownRight : Minus;
  return (
    <span className={`delta delta--${dir}`}>
      <Icon size={14} />
      {rounded > 0 ? '+' : ''}
      {formatNumber(rounded)}
      {unit && ` ${unit}`}
    </span>
  );
}
