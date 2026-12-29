export type Role = 'customer' | 'manager' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  photoURL: string;
  phone: string;
  address: string;
  role: Role;
  isActive: boolean;
}

export interface Category {
  _id: string;
  name: string;
  image: string;
}

export interface Store {
  _id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  image: string;
  isActive: boolean;
  manager?: { _id: string; name: string; email: string };
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number;
  finalPrice: number;
  stock: number;
  category: { _id: string; name: string } | null;
  store: { _id: string; name: string; address?: string; phone?: string } | null;
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  storeName: string;
  price: number;
  finalPrice: number;
  stock: number;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  summary: {
    quantity: number;
    subtotal: number;
    discount: number;
    deliveryCharge: number;
    total: number;
  };
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Ready for Delivery'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  _id: string;
  orderNumber: string;
  createdAt: string;
  total: number;
  status: OrderStatus;
  paymentMethod: 'COD' | 'Stripe';
  paymentStatus: 'Paid' | 'Unpaid';
  refunded: boolean;
  store?: { name: string } | null;
  customer?: { name: string } | null;
  items: { name: string; unit: string; quantity: number }[];
  delivery: {
    customerName: string;
    contactNumber: string;
    deliveryAddress: string;
  };
}

export interface Transaction {
  _id: string;
  tranId: string;
  amount: number;
  method: 'COD' | 'Stripe';
  status: 'Paid' | 'Unpaid';
  gatewayStatus: 'pending' | 'paid' | 'failed' | 'cancelled';
  createdAt: string;
  paidAt?: string;
  customer: { name: string; email: string } | null;
  orders: { _id: string; orderNumber: string }[];
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Point {
  label: string;
  value: number;
}
