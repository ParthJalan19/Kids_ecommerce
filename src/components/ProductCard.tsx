"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingCart, Star } from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { QuickViewModal } from "./QuickViewModal";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Signature"
  );
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const isWishlisted = wishlist.includes(product.id);

  const badgeStyles: Record<string, string> = {
    "Best Seller": "bg-[#ED7B62] text-white",
    New: "bg-[#2C8A83] text-white",
    Organic: "bg-[#4A9B6E] text-white",
    Limited: "bg-[#7A6FD6] text-white",
    "-15%": "bg-[#E65C87] text-white",
  };

  return (
    <>
      <article className="group bg-white rounded-2xl sm:rounded-3xl border border-[#EFE4D6] overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 hover:border-[#7CC5BE] transition-all duration-300">
        {/* Compact Square Image Frame */}
        <div className="relative aspect-square bg-[#FAF7F2] overflow-hidden">
          <Link
            href={`/product/${product.slug}`}
            className="block w-full h-full"
          >
            <img
              src={product.image}
              alt={`${product.name} — ${product.subtitle}`}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
            />
          </Link>

          {/* Colorful Pill Badge */}
          {product.badge && (
            <span
              className={`absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wide shadow-xs ${
                badgeStyles[product.badge] || "bg-[#2C8A83] text-white"
              }`}
            >
              {product.badge}
            </span>
          )}

          {/* Wishlist & Quick-View Action Buttons */}
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center shadow-xs hover:scale-110 transition cursor-pointer"
            >
              <Heart
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition ${
                  isWishlisted
                    ? "fill-[#EC5C87] text-[#EC5C87]"
                    : "text-[#6E6259]"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label={`Quick view ${product.name}`}
              title="Quick View"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center shadow-xs hover:scale-110 hover:text-[#2C8A83] text-[#6E6259] sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Compact Product Body */}
        <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
          <div>
            <Link href={`/product/${product.slug}`}>
              <h3 className="font-semibold text-xs sm:text-sm text-[#233230] hover:text-[#2C8A83] transition leading-snug line-clamp-2">
                {product.name}
              </h3>
            </Link>

            {/* Rating Row */}
            <div className="flex items-center gap-1 mt-1 text-[10px] sm:text-xs text-[#73665C]">
              <Star className="w-3 h-3 fill-[#F5B731] text-[#F5B731]" />
              <span className="font-semibold text-[#233230]">
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount})</span>
            </div>
          </div>

          {/* Price + Vibrant Add to Cart Row */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="font-bold text-sm sm:text-base text-[#233230]">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-[10px] sm:text-xs text-[#9C8F84] line-through">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-1">
                {product.colors.slice(0, 3).map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-3.5 h-3.5 rounded-full border cursor-pointer ${
                      selectedColor === c.name
                        ? "ring-2 ring-[#2C8A83] ring-offset-1 border-white"
                        : "border-[#DDD0C0]"
                    }`}
                    style={{ backgroundColor: c.hex }}
                    aria-label={`Select color ${c.name}`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart(product, product.sizes[0], selectedColor, 1)
              }
              className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-full border border-[#9CD4CE] bg-[#EFFAF8] hover:bg-[#2C8A83] hover:text-white hover:border-[#2C8A83] active:scale-95 text-[#1F6E6A] text-[11px] sm:text-xs font-semibold transition cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </article>

      <QuickViewModal
        product={quickViewOpen ? product : null}
        onClose={() => setQuickViewOpen(false)}
      />
    </>
  );
}
