import type { Payment } from '../types';
import { apiClient } from './client';

export async function createPayment(orderId: number): Promise<Payment> {
  const { data } = await apiClient.post<Payment>('/api/payments', { orderId });
  return data;
}

export async function fetchPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.get<Payment>(`/api/payments/${id}`);
  return data;
}

export async function fetchPaymentByOrder(orderId: number): Promise<Payment> {
  const { data } = await apiClient.get<Payment>(`/api/payments/by-order/${orderId}`);
  return data;
}

export async function completePayment(id: number): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/api/payments/${id}/complete`);
  return data;
}

export async function failPayment(id: number): Promise<Payment> {
  const { data } = await apiClient.post<Payment>(`/api/payments/${id}/fail`);
  return data;
}
