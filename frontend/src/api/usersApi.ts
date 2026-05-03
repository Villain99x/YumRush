import type { UserProfile } from '../types';
import { apiClient } from './client';

export async function fetchMe(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/api/users/me');
  return data;
}

export async function fetchUser(id: number): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>(`/api/users/${id}`);
  return data;
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  const { data } = await apiClient.get<UserProfile[]>('/api/users');
  return data;
}
