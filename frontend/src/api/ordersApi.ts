import type { Order, OrderStatus } from '../types';
import { apiClient } from './client';

export async function checkout(): Promise<Order> {
  const { data } = await apiClient.post<Order>('/api/orders/checkout');
  return data;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const { data } = await apiClient.get<Order[]>('/api/orders/mine');
  return data;
}

export async function fetchOrder(id: number): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/api/orders/${id}`);
  return data;
}

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  const { data } = await apiClient.get<Order[]>('/api/orders/admin/all');
  return data;
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const { data } = await apiClient.patch<Order>(`/api/orders/${id}/status`, { status });
  return data;
}
