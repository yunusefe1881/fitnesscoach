import { WEEKDAYS } from '../../../utils/date.js';
import { formatNumber, formatRest } from '../../../utils/format.js';

/** Read-only table view of every day in a program. */
export function ProgramView({ program }) {
  return (
    <div className="stack">
      {program.description && <p className="muted text-sm">{program.description}</p>}
      {program.days.map((day) => (
        <div key={day.id} className="history-item">
          <div className="row-between" style={{ padding: '12px 16px' }}>
            <div>
              <div style={{ fontWeight: 600 }}>{day.name}</div>
              <div className="text-xs subtle">{WEEKDAYS[day.weekday]}</div>
            </div>
            <span className="text-sm subtle">{day.exercises.length} egzersiz</span>
          </div>
          <div className="history-item__body table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Egzersiz</th>
                  <th>Set</th>
                  <th>Tekrar</th>
                  <th>Ağırlık</th>
                  <th>Dinlenme</th>
                </tr>
              </thead>
              <tbody>
                {day.exercises.map((e) => (
                  <tr key={e.id} title={e.description}>
                    <td style={{ whiteSpace: 'normal', minWidth: 160 }}>
                      <div style={{ fontWeight: 500 }}>{e.name}</div>
                      {e.description && <div className="text-xs subtle">{e.description}</div>}
                    </td>
                    <td>{e.sets}</td>
                    <td>{e.reps}</td>
                    <td>{e.weight ? `${formatNumber(e.weight)} kg` : 'Vücut ağırlığı'}</td>
                    <td>{formatRest(e.restSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
