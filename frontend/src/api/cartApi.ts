import type { Cart } from '../types';
import { apiClient } from './client';

export async function fetchCart(): Promise<Cart> {
  const { data } = await apiClient.get<Cart>('/api/cart');
  return data;
}

export async function addCartItem(foodItemId: number, quantity: number): Promise<Cart> {
  const { data } = await apiClient.post<Cart>('/api/cart/items', { foodItemId, quantity });
  return data;
}

export async function updateCartItem(cartItemId: number, quantity: number): Promise<Cart> {
  const { data } = await apiClient.patch<Cart>(`/api/cart/items/${cartItemId}`, { quantity });
  return data;
}

export async function removeCartItem(cartItemId: number): Promise<Cart> {
  const { data } = await apiClient.delete<Cart>(`/api/cart/items/${cartItemId}`);
  return data;
}

export async function clearCart(): Promise<Cart> {
  const { data } = await apiClient.delete<Cart>('/api/cart');
  return data;
}
