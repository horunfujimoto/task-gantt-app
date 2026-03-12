import client from './client';
import type { Group } from '../types';

export async function getAll(): Promise<Group[]> {
  const res = await client.get<Group[]>('/admin/groups');
  return res.data;
}

export async function create(data: { name: string }): Promise<Group> {
  const res = await client.post<Group>('/admin/groups', data);
  return res.data;
}

export async function update(id: string, data: { name: string }): Promise<Group> {
  const res = await client.put<Group>(`/admin/groups/${id}`, data);
  return res.data;
}

export async function del(id: string): Promise<void> {
  await client.delete(`/admin/groups/${id}`);
}
