import client from './client';
import type { User } from '../types';

export async function getAll(): Promise<User[]> {
  const res = await client.get<User[]>('/admin/users');
  return res.data;
}

export async function create(data: {
  username: string;
  password: string;
  display_name: string;
  role: 'admin' | 'member';
  group_id?: string | null;
}): Promise<User> {
  const res = await client.post<User>('/admin/users', data);
  return res.data;
}

export async function update(
  id: string,
  data: {
    display_name?: string;
    role?: 'admin' | 'member';
    group_id?: string | null;
    input_start_date?: string | null;
    password?: string;
  }
): Promise<User> {
  const res = await client.put<User>(`/admin/users/${id}`, data);
  return res.data;
}

export async function del(id: string): Promise<void> {
  await client.delete(`/admin/users/${id}`);
}
