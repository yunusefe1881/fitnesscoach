import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CIRCUMFERENCE_FIELDS } from '../../constants.js';
import { formatDate, formatShortDate } from '../../utils/date.js';
import { formatNumber } from '../../utils/format.js';

const AXIS = { stroke: 'var(--chart-axis)', tick: { fill: 'var(--text-3)', fontSize: 13 }, tickLine: false };
const GRID = { stroke: 'var(--chart-grid)', strokeDasharray: '0', vertical: false };

/** Fixed color per measurement — never re-assigned when series are toggled. */
const SERIES_COLORS = {
  waist: 'var(--series-1)',
  chest: 'var(--series-2)',
  arm: 'var(--series-3)',
  leg: 'var(--series-4)',
  hip: 'var(--series-5)',
};

function ChartTooltip({ active, payload, label, unit = '', labelFormatter = formatDate, extra }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__title">{labelFormatter(label)}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="chart-tooltip__row">
          <span className="chart-legend__swatch" style={{ background: p.color || p.stroke || p.fill }} />
          <span>{p.name}</span>
          <strong>
            {unit === '%' ? `%${p.value}` : formatNumber(p.value)}
            {unit && unit !== '%' && ` ${unit}`}
          </strong>
        </div>
      ))}
      {extra && extra(payload[0].payload)}
    </div>
  );
}

export function WeightChart({ data, height = 260 }) {
  const points = data.filter((d) => d.weight != null);
  const values = points.map((d) => d.weight);
  const min = Math.floor(Math.min(...values) - 1);
  const max = Math.ceil(Math.max(...values) + 1);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={points} margin={{ top: 10, right: 12, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="date" tickFormatter={formatShortDate} {...AXIS} minTickGap={24} />
        <YAxis domain={[min, max]} {...AXIS} axisLine={false} width={48} tickFormatter={(v) => `${v}`} />
        <Tooltip content={<ChartTooltip unit="kg" />} cursor={{ stroke: 'var(--border-strong)' }} />
        <Area
          type="monotone"
          dataKey="weight"
          name="Kilo"
          stroke="var(--accent)"
          strokeWidth={2}
          fill="url(#weightFill)"
          dot={{ r: 3, fill: 'var(--accent)', stroke: 'var(--surface-1)', strokeWidth: 2 }}
          activeDot={{ r: 5, stroke: 'var(--surface-1)', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Best set per training day for one exercise. */
export function ExerciseChart({ data, dataKey, unit, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -12 }}>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="date" tickFormatter={formatShortDate} {...AXIS} minTickGap={24} />
        <YAxis {...AXIS} axisLine={false} width={52} domain={['auto', 'auto']} tickFormatter={formatNumber} />
        <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ stroke: 'var(--border-strong)' }} />
        <Line type="monotone" dataKey={dataKey} name="En iyi set" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3, fill: 'var(--accent)', strokeWidth: 0 }} activeDot={{ r: 5, stroke: 'var(--surface-1)', strokeWidth: 2 }} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function MeasurementsChart({ data, height = 280 }) {
  const available = CIRCUMFERENCE_FIELDS.filter((f) => data.some((d) => d[f.key] != null));
  const [hidden, setHidden] = useState(() => new Set());
  const toggle = (key) =>
    setHidden((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  return (
    <div className="stack-sm">
      <div className="chart-legend" role="group" aria-label="Ölçümleri göster veya gizle">
        {available.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`chart-legend__item ${hidden.has(f.key) ? 'off' : ''}`}
            onClick={() => toggle(f.key)}
            aria-pressed={!hidden.has(f.key)}
          >
            <span className="chart-legend__swatch" style={{ background: SERIES_COLORS[f.key] }} />
            {f.label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="date" tickFormatter={formatShortDate} {...AXIS} minTickGap={24} />
          <YAxis {...AXIS} axisLine={false} width={48} domain={['auto', 'auto']} />
          <Tooltip content={<ChartTooltip unit="cm" />} cursor={{ stroke: 'var(--border-strong)' }} />
          {available
            .filter((f) => !hidden.has(f.key))
            .map((f) => (
              <Line
                key={f.key}
                type="monotone"
                dataKey={f.key}
                name={f.label}
                stroke={SERIES_COLORS[f.key]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: 'var(--surface-1)', strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyCompletionChart({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -12 }} barCategoryGap="28%">
        <CartesianGrid {...GRID} />
        <XAxis dataKey="weekStart" tickFormatter={formatShortDate} {...AXIS} />
        <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} {...AXIS} axisLine={false} width={48} tickFormatter={(v) => `%${v}`} />
        <Tooltip
          cursor={{ fill: 'var(--surface-2)' }}
          content={
            <ChartTooltip
              unit="%"
              labelFormatter={(l) => `${formatShortDate(l)} haftası`}
              extra={(row) => (
                <div className="text-xs subtle" style={{ marginTop: 4 }}>
                  {row.completed}/{row.scheduled} antrenman tamamlandı
                </div>
              )}
            />
          }
        />
        <Bar dataKey="rate" name="Tamamlama" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
