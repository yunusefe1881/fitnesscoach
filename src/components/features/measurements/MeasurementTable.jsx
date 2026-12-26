import { Pencil, Trash2, Ruler } from 'lucide-react';
import { CIRCUMFERENCE_FIELDS } from '../../../constants.js';
import { Button, Delta, EmptyState } from '../../ui/index.js';
import { formatDate } from '../../../utils/date.js';
import { formatNumber } from '../../../utils/format.js';

const cell = (v) => (v == null ? <span className="subtle">—</span> : formatNumber(v));

/** Measurement history, newest first, with change vs previous entry. */
export function MeasurementTable({ rows, onEdit, onDelete, onAdd }) {
  if (!rows.length) {
    return (
      <EmptyState
        icon={Ruler}
        compact
        title="Henüz ölçüm yok"
        description="Gelişimi takip etmeye başlamak için kilo ve çevre ölçülerini kaydedin."
        action={onAdd && <Button size="sm" onClick={onAdd}>İlk ölçümü kaydet</Button>}
      />
    );
  }
  const newestFirst = [...rows].reverse();
  return (
    <div className="table-wrap">
      <table className="table table--stack">
        <thead>
          <tr>
            <th>Tarih</th>
            <th>Kilo (kg)</th>
            <th>Değişim</th>
            {CIRCUMFERENCE_FIELDS.map((f) => (
              <th key={f.key}>{f.label} (cm)</th>
            ))}
            <th>Not</th>
            {(onEdit || onDelete) && <th><span className="sr-only">İşlemler</span></th>}
          </tr>
        </thead>
        <tbody>
          {newestFirst.map((row, i) => {
            const previous = newestFirst[i + 1];
            return (
              <tr key={row.id}>
                <td className="cell-title">{formatDate(row.date)}</td>
                <td data-label="Kilo (kg)" style={{ fontWeight: 650 }}>{cell(row.weight)}</td>
                <td data-label="Değişim">{previous ? <Delta value={row.weight - previous.weight} unit="kg" /> : <span className="subtle">Başlangıç</span>}</td>
                {CIRCUMFERENCE_FIELDS.map((f) => (
                  <td key={f.key} data-label={`${f.label} (cm)`} className={row[f.key] == null ? 'is-empty' : ''}>{cell(row[f.key])}</td>
                ))}
                <td data-label="Not" className={`subtle truncate cell-wide ${row.note ? '' : 'is-empty'}`} style={{ maxWidth: 200 }} title={row.note}>{row.note || '—'}</td>
                {(onEdit || onDelete) && (
                  <td className="cell-actions">
                    <div className="row" style={{ gap: 2, justifyContent: 'flex-end' }}>
                      {onEdit && <Button variant="ghost" size="sm" iconOnly icon={Pencil} onClick={() => onEdit(row)} aria-label="Düzenle" />}
                      {onDelete && <Button variant="ghost" size="sm" iconOnly icon={Trash2} onClick={() => onDelete(row)} aria-label="Sil" />}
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
