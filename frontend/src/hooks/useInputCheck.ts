import { useState, useEffect, useCallback } from 'react';
import type { InputCheckDay } from '../types';
import * as inputCheckApi from '../api/inputCheck';

interface UseInputCheckResult {
  days: InputCheckDay[];
  loading: boolean;
  acknowledge: (date: string) => Promise<void>;
}

export function useInputCheck(): UseInputCheckResult {
  const [days, setDays] = useState<InputCheckDay[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(() => {
    setLoading(true);
    inputCheckApi
      .check()
      .then((data) => setDays(data))
      .catch(() => setDays([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const acknowledge = useCallback(
    async (date: string) => {
      await inputCheckApi.acknowledge(date);
      setDays((prev) =>
        prev.map((d) => (d.date === date ? { ...d, acknowledged: true } : d))
      );
    },
    []
  );

  return { days, loading, acknowledge };
}
