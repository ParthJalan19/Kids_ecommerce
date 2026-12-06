"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BRAND, formatINR } from "@/lib/catalog";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    discount,
    shippingFee,
    giftWrap,
    setGiftWrap,
    giftWrapFee,
    totalBeforeCod,
    promoCode,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const [codeInput, setCodeInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    BRAND.freeShippingThreshold - subtotal
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotal / BRAND.freeShippingThreshold) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    const res = applyPromoCode(codeInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCodeInput("");
  };

  return (
    <div className="fixed inset-0 z-[85] no-print">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer Panel (uses 100dvh so mobile browser address bar never clips Checkout button) */}
      <aside className="absolute right-0 top-0 h-[100dvh] w-full max-w-md bg-[#FBF8F3] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E9DFD1] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#2E473B]" />
            <h2 className="font-display text-2xl font-semibold text-[#241D18]">
              Your Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-full hover:bg-[#F4EDE2] transition"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#E8EFE9]/70 border-b border-[#E9DFD1]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#2E473B] mb-1.5">
              <Truck className="w-4 h-4 shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span>You&apos;ve unlocked Complimentary Pan-India Air Shipping!</span>
              ) : (
                <span>
                  Add <strong>{formatINR(remainingForFreeShipping)}</strong> more
                  for Free Insured Pan-India Shipping
                </span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
              <div
                className="h-full bg-[#2E473B] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F4EDE2] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#C49A52]" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#241D18] mb-2">
                Your bag is empty
              </h3>
              <p className="text-sm text-[#6E6259] max-w-xs mb-6">
                Explore handcrafted Jaipur mulmul frocks, Chanderi lehengas, and
                organic baby heirlooms.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center gap-2 bg-[#2E473B] text-[#FBF8F3] px-6 py-3 rounded-full text-sm font-medium hover:bg-[#23382E] transition"
              >
                Explore Collections
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-4 bg-white p-3.5 rounded-2xl border border-[#E9DFD1]"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-24 rounded-xl overflow-hidden bg-[#F5EFE6] shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="font-semibold text-sm text-[#241D18] hover:text-[#2E473B] line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.productId, item.size, item.color)
                          }
                          className="text-[#6E6259] hover:text-red-600 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6E6259] mt-0.5">
                        Size: {item.size} · {item.color}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#E9DFD1] rounded-full bg-[#FBF8F3]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              item.quantity - 1
                            )
                          }
                          className="p-1.5 hover:text-[#2E473B]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              item.quantity + 1
                            )
                          }
                          className="p-1.5 hover:text-[#2E473B]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-semibold text-sm text-[#241D18]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Signature Luxury Gift Box Option */}
              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F6EBD4]/50 border border-[#C49A52]/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="mt-1 accent-[#2E473B] w-4 h-4 rounded"
                />
                <div className="flex-1 text-xs">
                  <div className="font-semibold text-[#241D18] flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-[#C49A52]" />
                    Signature Aaroha Keepsake Gift Box (+{formatINR(BRAND.giftWrapFee)})
                  </div>
                  <p className="text-[#6E6259] mt-0.5">
                    Gold-foiled linen box with satin ribbon & handwritten note.
                  </p>
                </div>
              </label>

              {/* Promo Code Input */}
              <div className="bg-white p-3.5 rounded-2xl border border-[#E9DFD1]">
                {promoCode ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-[#2E473B]">
                      <Tag className="w-3.5 h-3.5" />
                      {promoCode} applied (-{formatINR(discount)})
                    </span>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-red-600 hover:underline font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="Promo code (e.g. WELCOME10)"
                      className="flex-1 text-xs px-3 py-2 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] focus:outline-none focus:border-[#2E473B]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#241D18] text-white text-xs font-medium hover:bg-[#2E473B] transition"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoMsg && !promoCode && (
                  <p
                    className={`text-[11px] mt-1.5 ${
                      promoMsg.ok ? "text-[#2E473B]" : "text-red-600"
                    }`}
                  >
                    {promoMsg.text}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E9DFD1] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6E6259]">
                <span>Subtotal (incl. GST)</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#2E473B] font-medium">
                  <span>Promo Discount ({promoCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              {giftWrapFee > 0 && (
                <div className="flex justify-between text-[#6E6259]">
                  <span>Keepsake Gift Box</span>
                  <span>{formatINR(giftWrapFee)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6259]">
                <span>Pan-India Shipping</span>
                <span className={shippingFee === 0 ? "text-[#2E473B] font-medium" : ""}>
                  {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#241D18] pt-2 border-t border-[#E9DFD1]">
                <span>Estimated Total</span>
                <span>{formatINR(totalBeforeCod)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="w-full flex items-center justify-center gap-2 bg-[#2C8A83] hover:bg-[#23716B] text-white py-3.5 rounded-full text-sm font-semibold transition shadow-md"
            >
              Proceed to Secure Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-[11px] text-center text-[#6E6259]">
              Razorpay · UPI · Cards · Bank Transfer · Cash on Delivery
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
