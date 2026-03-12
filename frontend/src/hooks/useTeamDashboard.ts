import { useState, useEffect, useCallback } from 'react';
import type { TeamDashboardData } from '../types';
import * as teamApi from '../api/team';

interface UseTeamDashboardResult {
  data: TeamDashboardData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useTeamDashboard(period?: string, groupId?: string): UseTeamDashboardResult {
  const [data, setData] = useState<TeamDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    setLoading(true);
    setError(null);
    teamApi
      .dashboard(period, groupId)
      .then((d) => setData(d))
      .catch((e) => setError(e.message || 'データの取得に失敗しました'))
      .finally(() => setLoading(false));
  }, [period, groupId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
