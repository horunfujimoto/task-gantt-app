import { useState, useEffect } from 'react';
import type { TeamDashboardData, InputStatusRow } from '../types';
import * as teamApi from '../api/team';

export function useTeamDashboard(period?: string, groupId?: string) {
  const [data, setData] = useState<TeamDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    teamApi
      .dashboard(period, groupId)
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [period, groupId]);

  return { data, loading };
}

export function useInputStatus(period?: string, groupId?: string) {
  const [data, setData] = useState<InputStatusRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    teamApi
      .inputStatus(period, groupId)
      .then((d) => setData(d))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [period, groupId]);

  return { data, loading };
}
