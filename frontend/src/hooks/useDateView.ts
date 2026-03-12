import { useState, useEffect, useCallback } from 'react';
import type { DateViewData } from '../types';
import * as viewsApi from '../api/views';

interface UseDateViewResult {
  data: DateViewData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDateView(date: string): UseDateViewResult {
  const [data, setData] = useState<DateViewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    if (!date) return;
    setLoading(true);
    setError(null);
    viewsApi
      .byDate(date)
      .then((d) => setData(d))
      .catch((e) => setError(e.message || 'データの取得に失敗しました'))
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
