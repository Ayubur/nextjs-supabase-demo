export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  items: CartItem[];
  total_amount: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}
