import { useState, useEffect, useCallback } from 'react';
import type { TaskViewData } from '../types';
import * as viewsApi from '../api/views';

interface UseTaskViewResult {
  data: TaskViewData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useTaskView(month: string): UseTaskViewResult {
  const [data, setData] = useState<TaskViewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    if (!month) return;
    setLoading(true);
    setError(null);
    viewsApi
      .byTask(month)
      .then((d) => setData(d))
      .catch((e) => setError(e.message || 'データの取得に失敗しました'))
      .finally(() => setLoading(false));
  }, [month]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
