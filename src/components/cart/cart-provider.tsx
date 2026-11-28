"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";

export type CartItem = {
  product_id: string;
  slug: string;
  name: string;
  variant: string;
  unit_price: number;
  qty: number;
  image_url: string | null;
};

type State = { items: CartItem[]; hydrated: boolean };

type Action =
  | { type: "HYDRATE"; items: CartItem[] }
  | { type: "ADD"; item: Omit<CartItem, "qty">; qty?: number }
  | { type: "SET_QTY"; key: string; qty: number }
  | { type: "REMOVE"; key: string }
  | { type: "CLEAR" };

const STORAGE_KEY = "dapurmami_cart_v1";

/** Kunci unik item = produk + varian */
export const itemKey = (i: Pick<CartItem, "product_id" | "variant">) =>
  `${i.product_id}::${i.variant ?? ""}`;

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, items: action.items, hydrated: true };

    case "ADD": {
      const key = itemKey(action.item);
      const existing = state.items.find((i) => itemKey(i) === key);
      const qty = action.qty ?? 1;
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            itemKey(i) === key ? { ...i, qty: Math.min(i.qty + qty, 50) } : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.item, qty }] };
    }

    case "SET_QTY": {
      if (action.qty <= 0) {
        return { ...state, items: state.items.filter((i) => itemKey(i) !== action.key) };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          itemKey(i) === action.key ? { ...i, qty: Math.min(action.qty, 50) } : i
        ),
      };
    }

    case "REMOVE":
      return { ...state, items: state.items.filter((i) => itemKey(i) !== action.key) };

    case "CLEAR":
      return { ...state, items: [] };

    default:
      return state;
  }
}

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  total: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], hydrated: false });

  // Muat dari localStorage saat mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      dispatch({ type: "HYDRATE", items: raw ? (JSON.parse(raw) as CartItem[]) : [] });
    } catch {
      dispatch({ type: "HYDRATE", items: [] });
    }
  }, []);

  // Simpan tiap perubahan (setelah hydrate)
  useEffect(() => {
    if (!state.hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items, state.hydrated]);

  const count = state.items.reduce((n, i) => n + i.qty, 0);
  const total = state.items.reduce((sum, i) => sum + i.unit_price * i.qty, 0);

  const value: CartContextValue = {
    items: state.items,
    hydrated: state.hydrated,
    count,
    total,
    add: (item, qty) => dispatch({ type: "ADD", item, qty }),
    setQty: (key, qty) => dispatch({ type: "SET_QTY", key, qty }),
    remove: (key) => dispatch({ type: "REMOVE", key }),
    clear: () => dispatch({ type: "CLEAR" }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart harus dipakai di dalam <CartProvider>");
  return ctx;
}
