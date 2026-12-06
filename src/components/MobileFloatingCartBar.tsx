"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/catalog";

export function MobileFloatingCartBar() {
  const pathname = usePathname();
  const { cartCount, totalBeforeCod, setCartOpen } = useStore();

  // Hide on checkout, order pages, or product pages (product page has its own sticky buy bar)
  if (
    cartCount === 0 ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order") ||
    pathname.startsWith("/product/")
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-3 inset-x-3 z-40 sm:hidden no-print animate-fade-up">
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        className="w-full flex items-center justify-between gap-3 bg-gradient-to-r from-[#267E78] to-[#2F958E] text-white px-4 py-3 rounded-2xl shadow-xl border border-white/25 cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </span>
          <div className="text-left leading-tight">
            <p className="text-xs font-bold">
              {cartCount} {cartCount === 1 ? "item" : "items"} in your bag
            </p>
            <p className="text-[11px] text-[#DDF6F3]">
              Total: {formatINR(totalBeforeCod)}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 bg-white text-[#1F6E6A] px-3 py-1.5 rounded-full text-xs font-bold">
          View Bag <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
}
