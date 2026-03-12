import { useState, useEffect, useCallback, useMemo } from 'react';
import type { WorkEntry } from '../types';
import * as entriesApi from '../api/entries';

interface UseEntriesResult {
  entries: WorkEntry[];
  loading: boolean;
  refresh: () => void;
  totalEffort: number;
}

export function useEntries(date: string): UseEntriesResult {
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(() => {
    if (!date) return;
    setLoading(true);
    entriesApi
      .getByDate(date)
      .then((data) => setEntries(data || []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const totalEffort = useMemo(
    () => (entries || []).reduce((sum, e) => sum + e.effort, 0),
    [entries]
  );

  return { entries, loading, refresh: fetch, totalEffort };
}
