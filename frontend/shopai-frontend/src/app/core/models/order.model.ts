export interface OrderItemRequest {
  product_id: number;
  quantity: number;
}

export interface PlaceOrderRequest {
  items: OrderItemRequest[];
  shipping_address: string;
  payment_method: string;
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
  user_id: number;
  total_amount: number;
  shipping_address: string;
  payment_method: string;
  status: string;
  order_date: string;
  items: OrderItem[];
}
