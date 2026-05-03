import type { Category } from '../types';
import { apiClient } from './client';

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>('/api/categories');
  return data;
}

export async function fetchCategory(id: number): Promise<Category> {
  const { data } = await apiClient.get<Category>(`/api/categories/${id}`);
  return data;
}

export async function createCategory(body: { name: string; description?: string }): Promise<Category> {
  const { data } = await apiClient.post<Category>('/api/categories', body);
  return data;
}

export async function updateCategory(
  id: number,
  body: { name: string; description?: string }
): Promise<Category> {
  const { data } = await apiClient.put<Category>(`/api/categories/${id}`, body);
  return data;
}

export async function deleteCategory(id: number): Promise<void> {
  await apiClient.delete(`/api/categories/${id}`);
}
