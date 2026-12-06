"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { formatINR, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";

export function AutoScrollProductsStrip() {
  const { addToCart } = useStore();
  const trending = PRODUCTS.slice(0, 10);

  return (
    <div className="py-5 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3 flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E86F54]">
          Trending Now · Live Boutique Showcase
        </p>
        <Link
          href="/shop"
          className="text-xs font-bold text-[#2C8A83] hover:underline"
        >
          See All 24 →
        </Link>
      </div>

      {/* Smooth Continuous Horizontal Auto-Scrolling Product Strip */}
      <div className="animate-marquee flex items-stretch gap-3 sm:gap-4 px-3">
        {[...trending, ...trending].map((p, idx) => (
          <div
            key={`${p.id}-${idx}`}
            className="w-44 sm:w-52 shrink-0 bg-white rounded-2xl border border-[#EFE4D6] p-2.5 shadow-2xs hover:shadow-md hover:border-[#2C8A83] transition flex flex-col justify-between"
          >
            <Link href={`/product/${p.slug}`} className="block">
              <div className="aspect-square rounded-xl overflow-hidden bg-[#FAF7F2] mb-2">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <p className="text-xs font-bold text-[#233230] line-clamp-1">
                {p.name}
              </p>
              <div className="flex items-center gap-1 text-[10px] text-[#73665C] mt-0.5">
                <Star className="w-3 h-3 fill-[#F5B731] text-[#F5B731]" />
                <span>{p.rating.toFixed(1)}</span>
              </div>
            </Link>

            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#F4ECE2]">
              <span className="text-xs sm:text-sm font-bold text-[#1F6E6A]">
                {formatINR(p.price)}
              </span>
              <button
                type="button"
                onClick={() =>
                  addToCart(p, p.sizes[0], p.colors[0]?.name || "Signature", 1)
                }
                aria-label={`Add ${p.name} to bag`}
                className="w-7 h-7 rounded-full bg-[#EFFAF8] hover:bg-[#2C8A83] text-[#1F6E6A] hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
