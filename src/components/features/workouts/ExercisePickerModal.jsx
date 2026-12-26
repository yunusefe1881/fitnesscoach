import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Plus, Search } from 'lucide-react';
import { EXERCISE_CATEGORIES, EXERCISE_LIBRARY } from '../../../data/exerciseLibrary.js';
import { searchKey } from '../../../utils/format.js';
import { Button, EmptyState, Modal } from '../../ui/index.js';

/** "push-up", "Push Up" and "pushup" should all match. */
const toWords = (text) => searchKey(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Searchable exercise library. Calls `onAdd` with the chosen names, in the order they were ticked. */
export function ExercisePickerModal({ open, onClose, onAdd, dayName }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (!open) return;
    setSearch('');
    setCategory('all');
    setSelected([]);
  }, [open]);

  const results = useMemo(() => {
    const words = toWords(search);
    return EXERCISE_LIBRARY.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      const text = `${toWords(`${e.name} ${e.categoryLabel}`).join(' ')} ${toWords(e.name).join('')}`;
      return words.every((word) => text.includes(word));
    });
  }, [search, category]);

  const toggle = (exercise) =>
    setSelected((list) => (list.includes(exercise) ? list.filter((e) => e !== exercise) : [...list, exercise]));

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Egzersiz kütüphanesi"
      subtitle={`“${dayName}” gününe eklenecek hareketleri seçin.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Vazgeç</Button>
          <Button icon={Plus} disabled={!selected.length} onClick={() => onAdd(selected.map((e) => e.name))}>
            {selected.length ? `${selected.length} egzersizi ekle` : 'Egzersiz seçin'}
          </Button>
        </>
      }
    >
      <div className="stack-sm">
        <div className="toolbar">
          <div className="input-icon">
            <Search size={16} />
            <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Hareket ara…" aria-label="Hareket ara" autoFocus />
          </div>
          <select className="select" style={{ width: 210 }} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategori">
            <option value="all">Tüm kategoriler ({EXERCISE_LIBRARY.length})</option>
            {EXERCISE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label} ({c.count})</option>
            ))}
          </select>
        </div>
        <span className="text-xs subtle">{results.length} hareket</span>
        {results.length ? (
          <div className="exercise-picker">
            {results.map((exercise) => (
              <div key={exercise.url} className="exercise-picker__row">
                <label className="exercise-picker__label">
                  <input type="checkbox" checked={selected.includes(exercise)} onChange={() => toggle(exercise)} />
                  <span className="grow">
                    <span className="exercise-picker__name">{exercise.name}</span>
                    <span className="text-xs subtle">{exercise.categoryLabel}</span>
                  </span>
                </label>
                <a href={exercise.url} target="_blank" rel="noopener noreferrer" className="text-xs subtle row" style={{ gap: 4 }} aria-label={`${exercise.name} nasıl yapılır? (MACFit, yeni sekmede açılır)`}>
                  Nasıl yapılır? <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Search} compact title="Hareket bulunamadı" description="Farklı bir arama deneyin veya egzersizin adını programa elle yazın." />
        )}
      </div>
    </Modal>
  );
}
