import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { CartItem, Order } from '@/types';
import { menuItems, tables } from '@/data/menuData';

interface POSContextType {
  cart: CartItem[];
  orders: Order[];
  selectedTable: string;
  selectedCategory: string;
  subtotal: number;
  addToCart: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setSelectedTable: (table: string) => void;
  setSelectedCategory: (category: string) => void;
  placeOrder: (paymentMethod: 'cash' | 'card' | 'qr', customerName?: string) => Order | null;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  getTableStatus: (tableNumber: string) => 'available' | 'occupied' | 'reserved';
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

const TAX_RATE = 0.08;

export function POSProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedTable, setSelectedTable] = useState('1');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const addToCart = useCallback((itemId: string) => {
    const item = menuItems.find((m) => m.id === itemId);
    if (!item) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.id === itemId);
      if (existing) {
        return prev.map((c) =>
          c.id === itemId ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((c) => c.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((c) => c.id !== itemId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.id === itemId ? { ...c, quantity } : c))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    (paymentMethod: 'cash' | 'card' | 'qr', customerName?: string): Order | null => {
      if (cart.length === 0) return null;

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const tax = subtotal * TAX_RATE;
      const total = subtotal + tax;

      const order: Order = {
        id: `ORD-${Date.now()}`,
        tableNumber: selectedTable,
        items: [...cart],
        subtotal,
        tax,
        total,
        status: 'pending',
        paymentMethod,
        createdAt: new Date().toISOString(),
        customerName,
      };

      setOrders((prev) => [order, ...prev]);
      setCart([]);
      return order;
    },
    [cart, selectedTable]
  );

  const updateOrderStatus = useCallback((orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  }, []);

  const getTableStatus = useCallback(
    (tableNumber: string) => {
      const table = tables.find((t) => t.number === tableNumber);
      return table?.status || 'available';
    },
    []
  );

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <POSContext.Provider
      value={{
        cart,
        orders,
        selectedTable,
        selectedCategory,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        setSelectedTable,
        setSelectedCategory,
        placeOrder,
        updateOrderStatus,
        getTableStatus,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOS must be used within a POSProvider');
  }
  return context;
}
