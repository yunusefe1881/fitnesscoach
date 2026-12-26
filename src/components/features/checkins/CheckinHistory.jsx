import { useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { CHECKIN_FIELDS } from '../../../constants.js';
import { checkinWarnings } from '../../../services/checkinService.js';
import { formatShortDate, startOfWeekISO } from '../../../utils/date.js';
import { Button, Card, CardBody, CardHeader, EmptyState } from '../../ui/index.js';
import { CheckinModal } from './CheckinModal.jsx';

/** Weekly check-ins, newest first. Students can send or edit this week's. */
export function CheckinHistory({ checkins, studentId, canSend = false }) {
  const [open, setOpen] = useState(false);
  const thisWeek = checkins.find((c) => c.weekStart === startOfWeekISO());
  return (
    <Card>
      <CardHeader
        title="Haftalık durum"
        subtitle={canSend ? undefined : 'Öğrencinin kendi yanıtları'}
        icon={ClipboardCheck}
        action={canSend && <Button size="sm" variant={thisWeek ? 'secondary' : 'primary'} onClick={() => setOpen(true)}>{thisWeek ? 'Bu haftayı düzenle' : 'Bu haftayı doldur'}</Button>}
      />
      {checkins.length ? (
        <CardBody className="stack">
          {checkins.map((c) => {
            const warnings = checkinWarnings(c);
            return (
              <div key={c.id} className="note stack-sm">
                <strong>{formatShortDate(c.weekStart)} haftası</strong>
                <dl className="answers">
                  {CHECKIN_FIELDS.map((f) => (
                    <div key={f.key}>
                      <dt>{f.label}</dt>
                      <dd className={warnings.some((w) => w.startsWith(f.label)) ? 'text-warning' : ''}>{f.options[c[f.key] - 1]}</dd>
                    </div>
                  ))}
                </dl>
                {c.note && <p className="note__content">{c.note}</p>}
              </div>
            );
          })}
        </CardBody>
      ) : (
        <EmptyState icon={ClipboardCheck} compact title="Henüz yanıt yok" description={canSend ? 'Uyku, enerji, stres ve ağrı durumunuzu haftada bir paylaşın.' : 'Öğrenci haftalık formu doldurduğunda yanıtları burada görünür.'} />
      )}
      {canSend && <CheckinModal open={open} onClose={() => setOpen(false)} studentId={studentId} checkin={thisWeek} />}
    </Card>
  );
}
