import { createContext, useCallback, useContext, useMemo, useState } from "react";

import {
  AppUser,
  CartItem,
  Order,
  Restaurant,
  RestaurantSummary,
} from "@/types/models";
import { apiRequest } from "@/utils/api";

type AppContextType = {
  user: AppUser | null;
  restaurants: RestaurantSummary[];
  cart: CartItem[];
  loadingRestaurants: boolean;
  selectedCuisine: string;
  setSelectedCuisine: (value: string) => void;
  setGuestUser: (name: string) => void;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshRestaurants: () => Promise<void>;
  getRestaurantById: (id: string) => Promise<Restaurant>;
  addToCart: (restaurant: RestaurantSummary, item: Restaurant["menu"][number]) => void;
  decreaseCartItem: (menuItemId: string) => void;
  clearCart: () => void;
  cartTotal: number;
  cartRestaurantName: string;
  createOrder: (payload: {
    deliveryAddress: string;
    paymentMethod: "cod" | "online";
    notes: string;
  }) => Promise<Order>;
  getOrdersForUser: () => Promise<Order[]>;
  getOrderById: (orderId: string) => Promise<Order>;
  advanceOrderStatus: (orderId: string, status: Order["status"]) => Promise<Order>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [restaurants, setRestaurants] = useState<RestaurantSummary[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [selectedCuisine, setSelectedCuisine] = useState("all");

  const refreshRestaurants = useCallback(async () => {
    setLoadingRestaurants(true);
    try {
      const data = await apiRequest<RestaurantSummary[]>("/restaurants");
      setRestaurants(data);
    } finally {
      setLoadingRestaurants(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const data = await apiRequest<{ user: AppUser }>("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    setUser(data.user);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiRequest<{ user: AppUser }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setUser(data.user);
  }, []);

  const setGuestUser = useCallback((name: string) => {
    setUser({
      id: `guest-${Date.now()}`,
      name: name.trim() || "Guest User",
      email: "guest@quickeats.app",
      created_at: new Date().toISOString(),
      isGuest: true,
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setCart([]);
  }, []);

  const getRestaurantById = useCallback(
    async (id: string) => apiRequest<Restaurant>(`/restaurants/${id}`),
    []
  );

  const addToCart = useCallback((restaurant: RestaurantSummary, item: Restaurant["menu"][number]) => {
    setCart((prev) => {
      const hasOtherRestaurant = prev.some((entry) => entry.restaurant_id !== restaurant.id);
      const baseCart = hasOtherRestaurant ? [] : prev;
      const existing = baseCart.find((entry) => entry.menu_item_id === item.id);

      if (existing) {
        return baseCart.map((entry) =>
          entry.menu_item_id === item.id
            ? { ...entry, quantity: Math.min(10, entry.quantity + 1) }
            : entry
        );
      }

      return [
        ...baseCart,
        {
          menu_item_id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          image_base64: item.image_base64,
          restaurant_id: restaurant.id,
          restaurant_name: restaurant.name,
        },
      ];
    });
  }, []);

  const decreaseCartItem = useCallback((menuItemId: string) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.menu_item_id === menuItemId ? { ...entry, quantity: entry.quantity - 1 } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const cartRestaurantName = cart[0]?.restaurant_name || "";

  const createOrder = useCallback(async ({
    deliveryAddress,
    paymentMethod,
    notes,
  }: {
    deliveryAddress: string;
    paymentMethod: "cod" | "online";
    notes: string;
  }) => {
    if (!user) {
      throw new Error("Please log in or continue as guest.");
    }
    if (cart.length === 0) {
      throw new Error("Your cart is empty.");
    }

    const order = await apiRequest<Order>("/orders", {
      method: "POST",
      body: {
        user_id: user.id,
        user_name: user.name,
        restaurant_id: cart[0].restaurant_id,
        delivery_address: deliveryAddress,
        payment_method: paymentMethod,
        notes,
        items: cart.map((item) => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
        })),
      },
    });

    clearCart();
    return order;
  }, [cart, clearCart, user]);

  const getOrdersForUser = useCallback(async () => {
    if (!user) {
      return [];
    }
    return apiRequest<Order[]>(`/orders/user/${user.id}`);
  }, [user]);

  const getOrderById = useCallback(
    async (orderId: string) => apiRequest<Order>(`/orders/${orderId}`),
    []
  );

  const advanceOrderStatus = useCallback(
    async (orderId: string, status: Order["status"]) =>
      apiRequest<Order>(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status },
      }),
    []
  );

  const value: AppContextType = {
    user,
    restaurants,
    cart,
    loadingRestaurants,
    selectedCuisine,
    setSelectedCuisine,
    setGuestUser,
    register,
    login,
    logout,
    refreshRestaurants,
    getRestaurantById,
    addToCart,
    decreaseCartItem,
    clearCart,
    cartTotal,
    cartRestaurantName,
    createOrder,
    getOrdersForUser,
    getOrderById,
    advanceOrderStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used inside AppProvider.");
  }
  return context;
}
