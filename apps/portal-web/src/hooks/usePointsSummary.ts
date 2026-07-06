import { useCallback, useEffect, useState } from 'react';
import { fetchSummary, type PointsSummary } from '../shared/api/pointsClient';

export function usePointsSummary() {
  const [data, setData] = useState<PointsSummary | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const summary = await fetchSummary();
      setData(summary);
    } catch (e) {
      if ((e as Error).message === 'unauthorized') return;
      setError(true);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, error, loading, retry: load };
}
