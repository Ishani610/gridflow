import { useCallback, useEffect, useRef, useState } from 'react';

/** Loads data when `key` changes. Older data stays visible while newer data loads. */
export function useFetch(load, key = '') {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latest = useRef(0);
  const loader = useRef(load);
  loader.current = load;

  const reload = useCallback(async () => {
    const run = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loader.current();
      if (run === latest.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (run === latest.current) setState({ data: null, error, loading: false });
    }
  }, []);

  useEffect(() => { reload(); return () => { latest.current += 1; }; }, [key, reload]);
  const setData = useCallback((data) => setState({ data, error: null, loading: false }), []);
  return { ...state, reload, setData };
}
