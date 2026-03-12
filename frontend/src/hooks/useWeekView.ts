import { useState, useEffect, useCallback } from 'react';
import type { WeekViewData } from '../types';
import * as viewsApi from '../api/views';

interface UseWeekViewResult {
  data: WeekViewData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useWeekView(week: string): UseWeekViewResult {
  const [data, setData] = useState<WeekViewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    if (!week) return;
    setLoading(true);
    setError(null);
    viewsApi
      .byWeek(week)
      .then((d) => setData(d))
      .catch((e) => setError(e.message || 'データの取得に失敗しました'))
      .finally(() => setLoading(false));
  }, [week]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
