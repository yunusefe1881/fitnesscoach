import { Pencil, Trash2, Ruler } from 'lucide-react';
import { CIRCUMFERENCE_FIELDS } from '../../../constants.js';
import { Button, Delta, EmptyState } from '../../ui/index.js';
import { formatDate } from '../../../utils/date.js';

const cell = (v) => (v == null ? <span className="subtle">—</span> : v);

/** Measurement history, newest first, with change vs previous entry. */
export function MeasurementTable({ rows, onEdit, onDelete, onAdd }) {
  if (!rows.length) {
    return (
      <EmptyState
        icon={Ruler}
        compact
        title="No measurements yet"
        description="Log body weight and circumferences to start tracking progress."
        action={onAdd && <Button size="sm" onClick={onAdd}>Log first measurement</Button>}
      />
    );
  }
  const newestFirst = [...rows].reverse();
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Weight (kg)</th>
            <th>Change</th>
            {CIRCUMFERENCE_FIELDS.map((f) => (
              <th key={f.key}>{f.label} (cm)</th>
            ))}
            <th>Note</th>
            {(onEdit || onDelete) && <th />}
          </tr>
        </thead>
        <tbody>
          {newestFirst.map((row, i) => {
            const previous = newestFirst[i + 1];
            return (
              <tr key={row.id}>
                <td>{formatDate(row.date)}</td>
                <td style={{ fontWeight: 600 }}>{cell(row.weight)}</td>
                <td>{previous ? <Delta value={row.weight - previous.weight} unit="kg" /> : <span className="subtle">Start</span>}</td>
                {CIRCUMFERENCE_FIELDS.map((f) => (
                  <td key={f.key}>{cell(row[f.key])}</td>
                ))}
                <td className="subtle truncate" style={{ maxWidth: 200 }} title={row.note}>{row.note || '—'}</td>
                {(onEdit || onDelete) && (
                  <td>
                    <div className="row" style={{ gap: 2, justifyContent: 'flex-end' }}>
                      {onEdit && <Button variant="ghost" size="sm" iconOnly icon={Pencil} onClick={() => onEdit(row)} aria-label="Edit" />}
                      {onDelete && <Button variant="ghost" size="sm" iconOnly icon={Trash2} onClick={() => onDelete(row)} aria-label="Delete" />}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
