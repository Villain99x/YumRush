
import type { FoodItem, FoodItemStatus } from '../types';
import { apiClient } from './client';

export async function fetchFoods(categoryId?: number): Promise<FoodItem[]> {
  const { data } = await apiClient.get<FoodItem[]>('/api/foods', {
    params: categoryId != null ? { categoryId } : undefined,
  });
  return data;
}

export async function fetchFood(id: number): Promise<FoodItem> {
  const { data } = await apiClient.get<FoodItem>(`/api/foods/${id}`);
  return data;
}

export async function createFood(body: {
  name: string;
  description?: string;
  price: string;
  status?: FoodItemStatus;
  categoryId: number;
}): Promise<FoodItem> {
  const { data } = await apiClient.post<FoodItem>('/api/foods', body);
  return data;
}

export async function updateFood(
  id: number,
  body: {
    name: string;
    description?: string;
    price: string;
    status?: FoodItemStatus;
    categoryId: number;
  }
): Promise<FoodItem> {
  const { data } = await apiClient.put<FoodItem>(`/api/foods/${id}`, body);
  return data;
}

export async function deleteFood(id: number): Promise<void> {
  await apiClient.delete(`/api/foods/${id}`);
}
