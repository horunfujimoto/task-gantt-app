import { useState, useEffect, useCallback } from 'react';
import type { InputStatusRow } from '../types';
import * as teamApi from '../api/team';

interface UseInputStatusResult {
  rows: InputStatusRow[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useInputStatus(period?: string, groupId?: string): UseInputStatusResult {
  const [rows, setRows] = useState<InputStatusRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    setLoading(true);
    setError(null);
    teamApi
      .inputStatus(period, groupId)
      .then((d) => setRows(d))
      .catch((e) => setError(e.message || 'データの取得に失敗しました'))
      .finally(() => setLoading(false));
  }, [period, groupId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { rows, loading, error, refresh: fetch };
}
