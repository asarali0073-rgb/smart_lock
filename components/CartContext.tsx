'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
};

type AddPayload = Omit<CartItem, 'qty'>;

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  addToCart: (item: AddPayload, qty?: number) => void;
  removeFromCart: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'securelux-cart';
const MAX_QTY = 20;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load any saved cart after mount so server and client markup match on first paint.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed.filter(isCartItem));
      }
    } catch {
      // ignore unreadable storage
    }
    setHydrated(true);
  }, []);

  // Persist on every change, once we have loaded the initial value.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore full/blocked storage
    }
  }, [items, hydrated]);

  const addToCart = useCallback((item: AddPayload, qty = 1) => {
    setItems((current) => {
      const existing = current.find((row) => row.id === item.id);
      if (existing) {
        return current.map((row) =>
          row.id === item.id ? { ...row, qty: Math.min(MAX_QTY, row.qty + qty) } : row,
        );
      }
      return [...current, { ...item, qty: Math.min(MAX_QTY, Math.max(1, qty)) }];
    });
    setIsOpen(true);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setItems((current) => current.filter((row) => row.id !== id));
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((current) =>
      current.flatMap((row) => {
        if (row.id !== id) return [row];
        const next = Math.min(MAX_QTY, Math.round(qty));
        return next <= 0 ? [] : [{ ...row, qty: next }];
      }),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = useMemo(() => items.reduce((sum, row) => sum + row.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, row) => sum + row.price * row.qty, 0), [items]);

  const value = useMemo(
    () => ({ items, itemCount, subtotal, isOpen, addToCart, removeFromCart, setQty, clearCart, openCart, closeCart }),
    [items, itemCount, subtotal, isOpen, addToCart, removeFromCart, setQty, clearCart, openCart, closeCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.name === 'string' &&
    typeof row.price === 'number' &&
    typeof row.image === 'string' &&
    typeof row.qty === 'number'
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
