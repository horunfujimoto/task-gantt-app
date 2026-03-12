import { useState, useEffect, useCallback } from 'react';
import type { MonthViewData } from '../types';
import * as viewsApi from '../api/views';

interface UseMonthViewResult {
  data: MonthViewData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useMonthView(month: string): UseMonthViewResult {
  const [data, setData] = useState<MonthViewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    if (!month) return;
    setLoading(true);
    setError(null);
    viewsApi
      .byMonth(month)
      .then((d) => setData(d))
      .catch((e) => setError(e.message || 'データの取得に失敗しました'))
      .finally(() => setLoading(false));
  }, [month]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
