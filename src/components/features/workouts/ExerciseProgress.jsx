import { useState } from 'react';
import { Trophy } from 'lucide-react';
import { ExerciseChart } from '../../charts/ProgressCharts.jsx';
import { Button, Card, CardBody, CardHeader, EmptyState, SelectInput } from '../../ui/index.js';
import { formatDate } from '../../../utils/date.js';
import { formatSet, formatWeight } from '../../../utils/format.js';

const SHORT_LIST = 5;

/** Best set and progress chart for the chosen exercise, plus all records. */
export function ExerciseProgress({ progress }) {
  const [name, setName] = useState(null);
  const [showAll, setShowAll] = useState(false);
  if (!progress.length) {
    return (
      <Card>
        <CardHeader title="Rekorlar" icon={Trophy} />
        <EmptyState icon={Trophy} compact title="Henüz rekor yok" description="Antrenmanda setler girildikçe en iyi değerler burada görünür." />
      </Card>
    );
  }
  const selected = progress.find((p) => p.name === name) || progress[0];
  const rows = showAll ? progress : progress.slice(0, SHORT_LIST);
  return (
    <div className="grid grid-2" style={{ alignItems: 'start' }}>
      <Card>
        <CardHeader title="Egzersiz gelişimi" subtitle={selected.usesWeight ? 'Her antrenmandaki en ağır set, kg' : `Her antrenmandaki en iyi set, ${selected.unit}`} icon={Trophy} />
        <CardBody className="stack">
          <SelectInput
            label="Egzersiz"
            value={selected.name}
            onChange={(e) => setName(e.target.value)}
            options={progress.map((p) => p.name).sort((a, b) => a.localeCompare(b, 'tr'))}
          />
          <dl className="facts">
            {[['İlk', selected.first], ['Son', selected.last], ['Rekor', selected.best]].map(([label, set]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {set.weight ? formatWeight(set.weight) : `${set.reps} ${selected.unit}`}
                  {set.weight > 0 && <span className="facts__note">{set.reps} {selected.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
          {selected.points.length >= 2 ? (
            <ExerciseChart data={selected.points} dataKey={selected.usesWeight ? 'weight' : 'reps'} unit={selected.usesWeight ? 'kg' : selected.unit} />
          ) : (
            <p className="text-sm muted">Grafik için bu egzersizi en az iki farklı günde yapmak gerekiyor.</p>
          )}
        </CardBody>
      </Card>
      <Card flush>
        <CardHeader title="Rekorlar" subtitle="Grafiğini görmek için bir egzersiz seçin" icon={Trophy} />
        <div className="card__body">
          <div className="list">
            {rows.map((p) => (
              <button key={p.name} type="button" className="list-item" aria-pressed={p === selected} onClick={() => setName(p.name)}>
                <span className="grow">
                  <span className="list-item__title" style={{ display: 'block' }}>{p.name}</span>
                  <span className="list-item__meta">{formatDate(p.best.date)}</span>
                </span>
                <strong className="nums">{formatSet(p.best, p.unit)}</strong>
              </button>
            ))}
          </div>
          {progress.length > SHORT_LIST && (
            <div style={{ padding: '8px 16px' }}>
              <Button variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Daha az göster' : `Tümünü göster (${progress.length})`}</Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
