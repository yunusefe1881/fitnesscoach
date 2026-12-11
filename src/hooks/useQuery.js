import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribeToChanges } from '../data/db.js';

/**
 * Runs an async service call and re-runs it whenever data changes anywhere
 * in the app, so lists, stats and charts update automatically.
 *
 *   const { data, loading, error, reload } = useQuery(() => getStudent(id), [id]);
 */
export function useQuery(fetcher, deps = []) {
  const [state, setState] = useState({ data: undefined, loading: true, error: null });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const requestId = useRef(0);

  const load = useCallback(async (silent = false) => {
    const id = ++requestId.current;
    if (!silent) setState((s) => ({ ...s, loading: true }));
    try {
      const data = await fetcherRef.current();
      if (id === requestId.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (id === requestId.current) setState({ data: undefined, loading: false, error });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    load();
    let timer = null;
    const unsubscribe = subscribeToChanges(() => {
      // Coalesce bursts of writes (e.g. saving a whole program) into one reload.
      clearTimeout(timer);
      timer = setTimeout(() => load(true), 30);
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [load]);

  return { ...state, reload: load };
}
