import { useState } from 'react';
import { LayoutTemplate, Trash2 } from 'lucide-react';
import { useToast } from '../../../context/ToastContext.jsx';
import { useQuery } from '../../../hooks/useQuery.js';
import { deleteTemplate, getTemplates } from '../../../services/templateService.js';
import { Button, ConfirmDialog, EmptyState, Modal, QueryBoundary } from '../../ui/index.js';

/** The trainer's saved programs; choosing one fills the program form. */
export function TemplateModal({ open, onClose, trainerId, onChoose }) {
  const toast = useToast();
  const query = useQuery(() => getTemplates(trainerId), [trainerId]);
  const [deleting, setDeleting] = useState(null);
  return (
    <>
      <Modal open={open && !deleting} onClose={onClose} title="Şablondan başla" subtitle="Formdaki bilgilerin yerine şablondaki program gelir. Kaydetmeden önce düzenleyebilirsiniz.">
        <QueryBoundary query={query}>
          {(templates) =>
            templates.length ? (
              <div className="list">
                {templates.map((t) => (
                  <div key={t.id} className="list-item wrap" style={{ paddingLeft: 0, paddingRight: 0 }}>
                    <div className="grow" style={{ minWidth: 150 }}>
                      <div className="list-item__title">{t.name}</div>
                      <div className="list-item__meta">
                        Haftada {t.days.length} gün, {t.days.reduce((n, d) => n + d.exercises.length, 0)} egzersiz
                      </div>
                    </div>
                    <Button size="sm" onClick={() => onChoose(t)}>Kullan</Button>
                    <Button size="sm" variant="ghost" iconOnly icon={Trash2} aria-label={`${t.name} şablonunu sil`} onClick={() => setDeleting(t)} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={LayoutTemplate} compact title="Henüz şablon yok" description="Öğrencinin Antrenman sekmesinde, programın “Diğer” menüsünden “Şablon olarak kaydet”i seçin." />
            )
          }
        </QueryBoundary>
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Şablon silinsin mi?"
        message={deleting ? `“${deleting.name}” şablonu silinecek. Bu şablonla oluşturulan programlar etkilenmez.` : ''}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          await deleteTemplate(deleting.id);
          toast.success('Şablon silindi.');
        }}
      />
    </>
  );
}
