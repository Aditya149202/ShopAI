export const PAYMENT_METHODS = ['Cash on Delivery', 'Credit/Debit Card (demo)', 'UPI (demo)'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface OrderItemCreate {
  product_id: number;
  quantity: number;
}

export interface OrderCreate {
  items: OrderItemCreate[];
  shipping_address: string;
  payment_method: PaymentMethod;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  total_amount: number;
  shipping_address: string;
  payment_method: string;
  status: string;
  order_date: string;
  items: OrderItem[];
}
