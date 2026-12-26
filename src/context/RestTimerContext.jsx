import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Timer, X } from 'lucide-react';
import { formatClock } from '../utils/format.js';

const RestTimerContext = createContext(null);

function TimerBar({ timer, onChange, onClose }) {
  const [now, setNow] = useState(Date.now());
  const left = Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
  const done = left === 0;

  useEffect(() => {
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [timer]);

  useEffect(() => {
    if (!done) return undefined;
    navigator.vibrate?.([200, 100, 200]);
    const hide = setTimeout(onClose, 6000);
    return () => clearTimeout(hide);
  }, [done, onClose]);

  return (
    <div className={`rest-timer ${done ? 'rest-timer--done' : ''}`} role="region" aria-label="Dinlenme sayacı">
      <Timer size={22} aria-hidden />
      <div className="grow">
        <div className="rest-timer__label" role="status">{done ? 'Dinlenme bitti' : 'Dinlenme'}</div>
        <div className="text-sm truncate">{done ? 'Sıradaki sete geçebilirsiniz' : timer.label}</div>
      </div>
      {!done && (
        <>
          <strong className="rest-timer__clock" role="timer">{formatClock(left)}</strong>
          <button type="button" className="rest-timer__btn" onClick={() => onChange({ ...timer, endsAt: timer.endsAt + 15000 })} aria-label="15 saniye ekle">
            +15
          </button>
        </>
      )}
      <button type="button" className="rest-timer__btn" onClick={onClose} aria-label="Sayacı kapat">
        <X size={18} />
      </button>
    </div>
  );
}

/** One rest countdown for the whole app, so it survives switching pages. */
export function RestTimerProvider({ children }) {
  const [timer, setTimer] = useState(null);
  const stop = useCallback(() => setTimer(null), []);
  const api = useMemo(
    () => ({
      start: (seconds, label) => seconds > 0 && setTimer({ endsAt: Date.now() + seconds * 1000, label }),
      stop,
    }),
    [stop],
  );
  return (
    <RestTimerContext.Provider value={api}>
      {children}
      {timer && <TimerBar timer={timer} onChange={setTimer} onClose={stop} />}
    </RestTimerContext.Provider>
  );
}

export function useRestTimer() {
  return useContext(RestTimerContext);
}
