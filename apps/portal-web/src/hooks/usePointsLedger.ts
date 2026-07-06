import { useCallback, useEffect, useState } from 'react';
import { fetchLedger, fetchLedgerDetail, type LedgerDetail, type LedgerItem } from '../shared/api/pointsClient';

export function usePointsLedger() {
  const [items, setItems] = useState<LedgerItem[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [detail, setDetail] = useState<LedgerDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<Record<string, string>>({});

  const load = useCallback(async (params: Record<string, string> = {}) => {
    setLoading(true);
    setError(false);
    setLastQuery(params);
    try {
      const res = await fetchLedger(params);
      setItems(res.items);
    } catch {
      setError(true);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const applyTypeFilter = (type: string) => {
    setTypeFilter(type);
    const params = type ? { type } : {};
    load(params);
  };

  const openDetail = async (id: string) => {
    setDetailError(null);
    try {
      const res = await fetchLedgerDetail(id);
      setDetail(res);
    } catch (e) {
      setDetail(null);
      setDetailError('not-found');
    }
  };

  return {
    items,
    error,
    loading,
    retry: () => load(lastQuery),
    typeFilter,
    applyTypeFilter,
    detail,
    detailError,
    openDetail,
  };
}
