import client from './client';
import type { User } from '../types';

interface LoginResponse {
  token: string;
  user: User;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const res = await client.post<LoginResponse>('/auth/login', { username, password });
  localStorage.setItem('token', res.data.token);
  return res.data;
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout');
  localStorage.removeItem('token');
}

export async function getMe(): Promise<User> {
  const res = await client.get<User>('/auth/me');
  return res.data;
}
