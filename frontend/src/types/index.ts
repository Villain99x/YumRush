export type Role = 'ADMIN' | 'CUSTOMER';

export interface AuthUser {
  userId: number;
  email: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInMs: number;
  userId: number;
  email: string;
  role: Role;
}

export type FoodItemStatus = 'AVAILABLE' | 'OUT_OF_STOCK';

export interface FoodItem {
  id: number;
  name: string;
  description: string | null;
  price: string;
  status: FoodItemStatus;
  categoryId: number;
  categoryName: string | null;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  foodItemCount: number;
}

export interface CartItem {
  id: number;
  foodItemId: number;
  foodName: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  subtotal: string;
}

export type OrderStatus = 'PLACED' | 'PREPARING' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface OrderItem {
  id: number;
  foodItemId: number;
  foodName: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

export interface Order {
  id: number;
  userId: number;
  userEmail: string;
  status: OrderStatus;
  totalAmount: string;
  createdAt: string;
  items: OrderItem[];
  paymentId: number | null;
  paymentStatus: PaymentStatus | null;
}

export interface Payment {
  id: number;
  orderId: number;
  amount: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string | null;
}

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  createdAt: string;
}
