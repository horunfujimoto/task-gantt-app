import client from './client';
import type { InputCheckDay } from '../types';

export async function check(): Promise<InputCheckDay[]> {
  const res = await client.get<InputCheckDay[]>('/input-check');
  return res.data;
}

export async function acknowledge(date: string): Promise<void> {
  await client.post(`/input-check/${date}/acknowledge`);
}
