import client from './client';
import type { WorkEntry } from '../types';

export async function getByDate(date: string): Promise<WorkEntry[]> {
  const res = await client.get<WorkEntry[]>('/entries', { params: { date } });
  return res.data;
}

export async function getByWeek(week: string): Promise<WorkEntry[]> {
  const res = await client.get<WorkEntry[]>('/entries', { params: { week } });
  return res.data;
}

export async function getByMonth(month: string): Promise<WorkEntry[]> {
  const res = await client.get<WorkEntry[]>('/entries', { params: { month } });
  return res.data;
}

interface CreateEntryData {
  task_master_id: string;
  work_date: string;
  effort: number;
  memo?: string;
  start_time?: string;
  sort_order?: number;
}

export async function create(data: CreateEntryData): Promise<WorkEntry> {
  const res = await client.post<WorkEntry>('/entries', data);
  return res.data;
}

export async function update(id: string, data: Partial<CreateEntryData>): Promise<WorkEntry> {
  const res = await client.put<WorkEntry>(`/entries/${id}`, data);
  return res.data;
}

export async function del(id: string): Promise<void> {
  await client.delete(`/entries/${id}`);
}
