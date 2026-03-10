export interface AppUser {
  id: string;
  name: string;
  email: string;
  created_at: string;
  isGuest?: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  is_veg: boolean;
  prep_time_min: number;
  image_base64: string;
}

export interface RestaurantSummary {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  rating: number;
  delivery_time_min: number;
  delivery_fee: number;
  image_base64: string;
}

export interface Restaurant extends RestaurantSummary {
  menu: MenuItem[];
}

export interface CartItem {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
  image_base64: string;
  restaurant_id: string;
  restaurant_name: string;
}

export interface OrderStatusEvent {
  status: string;
  timestamp: string;
}

export interface OrderItem {
  menu_item_id: string;
  name: string;
  price: number;
  quantity: number;
  image_base64: string;
  line_total: number;
}

export interface Order {
  id: string;
  user_id: string;
  user_name: string;
  restaurant_id: string;
  restaurant_name: string;
  delivery_address: string;
  payment_method: "cod" | "online";
  notes: string;
  total_amount: number;
  status: "placed" | "preparing" | "out_for_delivery" | "delivered";
  estimated_delivery_min: number;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  status_history: OrderStatusEvent[];
}