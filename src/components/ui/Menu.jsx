import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Button } from './Button.jsx';

/**
 * Secondary actions behind one button.
 * `items`: { label, icon, onClick, danger, checked } or { heading }.
 */
export function Menu({ label = 'Diğer', items }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !root.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      root.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="menu" ref={root} onBlur={(e) => e.relatedTarget && !root.current.contains(e.relatedTarget) && setOpen(false)}>
      <Button variant="secondary" icon={MoreHorizontal} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {label}
      </Button>
      {open && (
        <div className="menu__list">
          {items.map((item) =>
            item.heading ? (
              <div key={item.heading} className="menu__heading">{item.heading}</div>
            ) : (
              <button
                key={item.label}
                type="button"
                className={`menu__item ${item.danger ? 'menu__item--danger' : ''}`}
                aria-pressed={item.checked}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                {item.icon && <item.icon size={18} />}
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
