import { useState } from 'react';
import { Lock, Pin, PinOff, Pencil, Trash2, StickyNote, Save, X } from 'lucide-react';
import { useQuery } from '../../../hooks/useQuery.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { addNote, deleteNote, getNotes, togglePinNote, updateNote } from '../../../services/noteService.js';
import { Button, ConfirmDialog, EmptyState, QueryBoundary } from '../../ui/index.js';
import { formatDateTime } from '../../../utils/date.js';

/** Private trainer notes for a student. Only rendered in trainer views. */
export function NotesPanel({ trainerId, studentId }) {
  const toast = useToast();
  const query = useQuery(() => getNotes(trainerId, studentId), [trainerId, studentId]);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (fn, message) => {
    setBusy(true);
    try {
      await fn();
      if (message) toast.success(message);
      return true;
    } catch (err) {
      toast.error(err);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => addNote(trainerId, studentId, draft), 'Not eklendi.')) setDraft('');
  };

  return (
    <div className="stack">
      <div className="row text-sm subtle" style={{ gap: 6 }}>
        <Lock size={14} /> Özel — bu notları yalnızca siz görebilirsiniz. Öğrenciler erişemez.
      </div>
      <form className="stack-sm" onSubmit={submit}>
        <textarea
          className="textarea"
          rows={3}
          value={draft}
          maxLength={2000}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Sakatlıklar, tercihler, gözlemler…"
          aria-label="Yeni not"
        />
        <div className="row-between">
          <span className="text-xs subtle">{draft.length}/2000</span>
          <Button type="submit" size="sm" icon={StickyNote} disabled={!draft.trim()} loading={busy}>
            Not ekle
          </Button>
        </div>
      </form>

      <QueryBoundary query={query}>
        {(notes) =>
          notes.length ? (
            <div className="stack-sm">
              {notes.map((note) => (
                <div key={note.id} className={`note ${note.pinned ? 'pinned' : ''}`}>
                  {editingId === note.id ? (
                    <div className="stack-sm">
                      <textarea className="textarea" rows={3} value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus aria-label="Notu düzenle" />
                      <div className="row" style={{ justifyContent: 'flex-end' }}>
                        <Button size="sm" variant="ghost" icon={X} onClick={() => setEditingId(null)}>Vazgeç</Button>
                        <Button
                          size="sm"
                          icon={Save}
                          loading={busy}
                          onClick={async () => {
                            if (await run(() => updateNote(trainerId, note.id, editText), 'Not güncellendi.')) setEditingId(null);
                          }}
                        >
                          Kaydet
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="note__content">{note.content}</p>
                      <div className="row-between" style={{ marginTop: 10 }}>
                        <span className="text-xs subtle row" style={{ gap: 6 }}>
                          {note.pinned && <Pin size={12} className="text-warning" />}
                          {formatDateTime(note.createdAt)}
                          {note.updatedAt !== note.createdAt && ' (düzenlendi)'}
                        </span>
                        <div className="row" style={{ gap: 2 }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            iconOnly
                            icon={note.pinned ? PinOff : Pin}
                            title={note.pinned ? 'Sabitlemeyi kaldır' : 'Üste sabitle'}
                            aria-label={note.pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                            onClick={() => run(() => togglePinNote(trainerId, note.id))}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            iconOnly
                            icon={Pencil}
                            aria-label="Düzenle"
                            onClick={() => {
                              setEditingId(note.id);
                              setEditText(note.content);
                            }}
                          />
                          <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label="Sil" onClick={() => setDeleting(note)} />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={StickyNote} compact title="Henüz not yok" description="Sakatlıkları, tercihleri ve gözlemlerinizi kaydedin." />
          )
        }
      </QueryBoundary>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Not silinsin mi?"
        message="Bu not kalıcı olarak silinecek."
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          await deleteNote(trainerId, deleting.id);
          toast.success('Not silindi.');
        }}
      />
    </div>
  );
}
