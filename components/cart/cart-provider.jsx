"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "panganara_cart_v1";
const MAX_QUANTITY = 50;
const SERVER_STATE = { items: [], ready: false };

let cartState = SERVER_STATE;
let hydrated = false;
const listeners = new Set();

function sanitize(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(
      (item) =>
        item &&
        Number.isInteger(Number(item.id)) &&
        Number(item.id) > 0 &&
        Number(item.quantity) > 0,
    )
    .slice(0, 20)
    .map((item) => ({
      id: Number(item.id),
      name: String(item.name || ""),
      price: Number(item.price) || 0,
      image_url: String(item.image_url || ""),
      category: String(item.category || ""),
      quantity: Math.min(
        Math.max(Number.parseInt(item.quantity, 10) || 1, 1),
        MAX_QUANTITY,
      ),
    }));
}

function readStoredItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  cartState = { items: readStoredItems(), ready: true };
}

hydrate();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return cartState;
}

function getServerSnapshot() {
  return SERVER_STATE;
}

function commit(items) {
  const nextItems = typeof items === "function" ? items(cartState.items) : items;
  cartState = { items: nextItems, ready: true };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  } catch {
    // Penyimpanan lokal mungkin penuh atau diblokir.
  }
  listeners.forEach((listener) => listener());
}

export function CartProvider({ children }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const [open, setOpen] = useState(false);

  const addItem = useCallback((product, quantity = 1) => {
    const qty = Math.min(
      Math.max(Number.parseInt(quantity, 10) || 1, 1),
      MAX_QUANTITY,
    );
    commit((previous) => {
      const existing = previous.find(
        (item) => item.id === Number(product.id),
      );
      if (existing) {
        return previous.map((item) =>
          item.id === Number(product.id)
            ? {
                ...item,
                quantity: Math.min(item.quantity + qty, MAX_QUANTITY),
              }
            : item,
        );
      }
      return [
        ...previous,
        {
          id: Number(product.id),
          name: product.name,
          price: Number(product.price) || 0,
          image_url: product.image_url || "",
          category: product.category || "",
          quantity: qty,
        },
      ];
    });
    setOpen(true);
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    commit((previous) =>
      previous.flatMap((item) => {
        if (item.id !== Number(id)) return [item];
        const qty = Math.min(
          Math.max(Number.parseInt(quantity, 10) || 0, 0),
          MAX_QUANTITY,
        );
        return qty <= 0 ? [] : [{ ...item, quantity: qty }];
      }),
    );
  }, []);

  const removeItem = useCallback((id) => {
    commit((previous) =>
      previous.filter((item) => item.id !== Number(id)),
    );
  }, []);

  const clear = useCallback(() => commit([]), []);

  const count = snapshot.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const subtotal = snapshot.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const value = useMemo(
    () => ({
      items: snapshot.items,
      ready: snapshot.ready,
      open,
      setOpen,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      count,
      subtotal,
    }),
    [
      snapshot,
      open,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      count,
      subtotal,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart harus dipakai di dalam CartProvider.");
  }
  return context;
}
