import client from './client';
import type { TaskViewData, DateViewData, WeekViewData, MonthViewData } from '../types';

export async function byTask(month: string): Promise<TaskViewData> {
  const res = await client.get<TaskViewData>('/views/by-task', { params: { month } });
  return res.data;
}

export async function byDate(date: string): Promise<DateViewData> {
  const res = await client.get<DateViewData>('/views/by-date', { params: { date } });
  return res.data;
}

export async function byWeek(week: string): Promise<WeekViewData> {
  const res = await client.get<WeekViewData>('/views/by-week', { params: { week } });
  return res.data;
}

export async function byMonth(month: string): Promise<MonthViewData> {
  const res = await client.get<MonthViewData>('/views/by-month', { params: { month } });
  return res.data;
}
