import client from './client';
import type { TeamDashboardData, InputStatusRow, WorkEntry, TaskViewData } from '../types';

export async function dashboard(period?: string, groupId?: string): Promise<TeamDashboardData> {
  const res = await client.get<TeamDashboardData>('/admin/team/dashboard', {
    params: { period, group_id: groupId },
  });
  return res.data;
}

interface WeeklyCompareData {
  week: string;
  users: {
    user_id: string;
    display_name: string;
    daily_totals: Record<string, number>;
    week_total: number;
  }[];
}

export async function weeklyCompare(week: string, userIds: string[]): Promise<WeeklyCompareData> {
  const res = await client.get<WeeklyCompareData>('/admin/team/weekly-compare', {
    params: { week, users: userIds.join(',') },
  });
  return res.data;
}

export async function inputStatus(period?: string, groupId?: string): Promise<InputStatusRow[]> {
  const res = await client.get<InputStatusRow[]>('/admin/team/input-status', {
    params: { period, group_id: groupId },
  });
  return res.data;
}

export async function memberEntries(
  id: string,
  params: { date?: string; week?: string; month?: string }
): Promise<WorkEntry[]> {
  const res = await client.get<WorkEntry[]>(`/admin/members/${id}/entries`, { params });
  return res.data;
}

export async function memberTaskView(id: string, month: string): Promise<TaskViewData> {
  const res = await client.get<TaskViewData>(`/admin/members/${id}/views/by-task`, {
    params: { month },
  });
  return res.data;
}
