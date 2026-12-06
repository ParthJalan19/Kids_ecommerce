"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BRAND, PROMO_CODES } from "@/lib/catalog";
import { CartItem, OrderRecord, Product } from "@/lib/types";

interface ToastMessage {
  id: number;
  text: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  createdAt: string;
  savedAddress?: {
    addressLine1: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  cart: CartItem[];
  wishlist: string[];
  orders: OrderRecord[];
  cartOpen: boolean;
  searchOpen: boolean;
  promoCode: string;
  giftWrap: boolean;
  giftNote: string;
  toasts: ToastMessage[];
  cartCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  giftWrapFee: number;
  gstAmount: number;
  totalBeforeCod: number;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setGiftWrap: (val: boolean) => void;
  setGiftNote: (val: string) => void;
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  addOrderRecord: (order: OrderRecord) => void;
  showToast: (text: string) => void;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = "aaroha_cart_v1";
const WISHLIST_KEY = "aaroha_wishlist_v1";
const ORDERS_KEY = "aaroha_orders_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const refreshUser = async (): Promise<AuthUser | null> => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/me", { method: "DELETE" });
    } catch {
      // ignore
    }
    setUser(null);
    showToast("Signed out safely");
  };

  useEffect(() => {
    refreshUser();
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      const savedWishlist = localStorage.getItem(WISHLIST_KEY);
      const savedOrders = localStorage.getItem(ORDERS_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, hydrated]);

  const showToast = (text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addToCart = (
    product: Product,
    size: string,
    color: string,
    quantity = 1
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          item.color === color
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          price: product.price,
          size,
          color,
          quantity,
        },
      ];
    });
    showToast(`Added "${product.name}" (${size}) to bag`);
    setCartOpen(true);
  };

  const updateQuantity = (
    productId: string,
    size: string,
    color: string,
    quantity: number
  ) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId &&
        item.size === size &&
        item.color === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size &&
            item.color === color
          )
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode("");
    setGiftWrap(false);
    setGiftNote("");
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast("Removed from your wishlist");
        return prev.filter((id) => id !== productId);
      }
      showToast("Saved to your wishlist");
      return [...prev, productId];
    });
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const discount = useMemo(() => {
    if (!promoCode) return 0;
    const rule = PROMO_CODES[promoCode.toUpperCase()];
    if (!rule || subtotal < rule.minOrder) return 0;
    if (rule.type === "percent") {
      return Math.round((subtotal * rule.value) / 100);
    }
    return Math.min(rule.value, subtotal);
  }, [promoCode, subtotal]);

  const shippingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= BRAND.freeShippingThreshold ? 0 : 199;
  }, [subtotal]);

  const giftWrapFee = giftWrap && subtotal > 0 ? BRAND.giftWrapFee : 0;

  const totalBeforeCod = Math.max(0, subtotal - discount + shippingFee + giftWrapFee);

  // Prices are GST-inclusive (12% apparel GST)
  const gstAmount = Math.round((totalBeforeCod * 12) / 112);

  const applyPromoCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    const rule = PROMO_CODES[code];
    if (!rule) {
      return {
        ok: false,
        message: "Invalid code. Try WELCOME10, LUXURY15, or JOY500.",
      };
    }
    if (subtotal < rule.minOrder) {
      return {
        ok: false,
        message: `Add ₹${(rule.minOrder - subtotal).toLocaleString("en-IN")} more to unlock ${code}.`,
      };
    }
    setPromoCode(code);
    showToast(`Promo code ${code} applied!`);
    return { ok: true, message: `${code} applied — ${rule.label}` };
  };

  const removePromoCode = () => {
    setPromoCode("");
  };

  const addOrderRecord = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        wishlist,
        orders,
        cartOpen,
        searchOpen,
        promoCode,
        giftWrap,
        giftNote,
        toasts,
        cartCount,
        subtotal,
        discount,
        shippingFee,
        giftWrapFee,
        gstAmount,
        totalBeforeCod,
        setCartOpen,
        setSearchOpen,
        setGiftWrap,
        setGiftNote,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        applyPromoCode,
        removePromoCode,
        addOrderRecord,
        showToast,
        refreshUser,
        logout,
      }}
    >
      {children}
      {/* Floating Luxury Toast Stack */}
      <div
        className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 pointer-events-none no-print"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="bg-[#241D18] text-[#FBF8F3] px-4 py-3 rounded-xl shadow-xl border border-[#C49A52]/40 text-sm flex items-center gap-2.5 animate-fade-in"
          >
            <span className="w-2 h-2 rounded-full bg-[#C49A52]" />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
