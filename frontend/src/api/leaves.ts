import client from './client';
import type { LeaveRecord } from '../types';

export async function getByDateRange(startDate: string, endDate: string): Promise<LeaveRecord[]> {
  const res = await client.get<LeaveRecord[]>('/leaves', {
    params: { start_date: startDate, end_date: endDate },
  });
  return res.data;
}

export async function upsert(data: {
  leave_date: string;
  leave_type: 'full_day' | 'hourly';
  hours: number;
  note?: string;
}): Promise<LeaveRecord> {
  const res = await client.post<LeaveRecord>('/leaves', data);
  return res.data;
}

export async function del(date: string): Promise<void> {
  await client.delete(`/leaves/${date}`);
}
