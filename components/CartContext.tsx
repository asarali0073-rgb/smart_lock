'use client';

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

type CartContextValue = {
  itemCount: number;
  addToCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [itemCount, setItemCount] = useState(0);

  function addToCart() {
    setItemCount((count) => count + 1);
  }

  return (
    <CartContext.Provider value={{ itemCount, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
}
