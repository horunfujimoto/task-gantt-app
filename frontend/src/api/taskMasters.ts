import client from './client';
import type { TaskMaster } from '../types';

export async function getActive(): Promise<TaskMaster[]> {
  const res = await client.get<TaskMaster[]>('/task-masters');
  return res.data;
}

export async function getAll(): Promise<TaskMaster[]> {
  const res = await client.get<TaskMaster[]>('/admin/task-masters');
  return res.data;
}

export async function create(data: Partial<TaskMaster>): Promise<TaskMaster> {
  const res = await client.post<TaskMaster>('/admin/task-masters', data);
  return res.data;
}

export async function update(id: string, data: Partial<TaskMaster>): Promise<TaskMaster> {
  const res = await client.put<TaskMaster>(`/admin/task-masters/${id}`, data);
  return res.data;
}

export async function toggle(id: string): Promise<TaskMaster> {
  const res = await client.patch<TaskMaster>(`/admin/task-masters/${id}/toggle`);
  return res.data;
}
