"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { OrderItemType } from "@/types/database";

export interface CartItem {
  key: string; // variant_id o 'sub-ai-monthly'
  item_type: OrderItemType;
  product_id: string | null;
  variant_id: string | null;
  subscription_plan?: string;
  name: string;
  variant_name: string;
  sku: string;
  unit_price: number;
  quantity: number;
  max_stock: number;
  is_digital: boolean;
  is_preorder: boolean;
  image?: string | null;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  hasPhysicalItems: boolean;
  hasSubscription: boolean;
}

const STORAGE_KEY = "hifit_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export const AI_SUBSCRIPTION_CART_ITEM: Omit<CartItem, "quantity"> = {
  key: "sub-ai-monthly",
  item_type: "subscription",
  product_id: null,
  variant_id: null,
  subscription_plan: "Entrenador Virtual HIFIT IA — Mensual",
  name: "Suscripción Entrenador Virtual HIFIT IA",
  variant_name: "Plan Mensual • Ciclos de 4 Semanas + Hoja de Control",
  sku: "HIFIT-SUB-AI-MES",
  unit_price: 29.0,
  max_stock: 1,
  is_digital: true,
  is_preorder: false,
  image: null,
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(parsed);
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, quantity = 1) => {
      if (incoming.max_stock <= 0) return;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === incoming.key);
        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, incoming.max_stock);
          return prev.map((i) =>
            i.key === incoming.key ? { ...i, quantity: nextQty } : i
          );
        }
        const initialQty = Math.min(Math.max(1, quantity), incoming.max_stock);
        return [...prev, { ...incoming, quantity: initialQty }];
      });
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.key !== key);
      }
      return prev.map((i) => {
        if (i.key !== key) return i;
        const clamped = Math.min(quantity, i.max_stock);
        return { ...i, quantity: clamped };
      });
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0);
  const hasPhysicalItems = items.some((item) => !item.is_digital);
  const hasSubscription = items.some((item) => item.item_type === "subscription");

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        hasPhysicalItems,
        hasSubscription,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
