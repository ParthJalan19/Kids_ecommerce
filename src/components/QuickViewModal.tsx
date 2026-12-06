"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShoppingBag, Star, X } from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart } = useStore();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");

  useEffect(() => {
    if (!product) return;
    setSize(product.sizes[0] || "Standard");
    setColor(product.colors[0]?.name || "Signature");

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 no-print">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#EFE4D6] grid grid-cols-1 sm:grid-cols-2 animate-fade-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 shadow-sm flex items-center justify-center hover:bg-[#F4EBE0] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="aspect-square bg-[#FAF7F2]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs">
              <Star className="w-3.5 h-3.5 fill-[#F5B731] text-[#F5B731]" />
              <span className="font-bold text-[#233230]">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[#73665C]">
                ({product.reviewCount} reviews)
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1F4A47] leading-tight">
                {product.name}
              </h3>
              <p className="text-xs text-[#66594F] mt-0.5">{product.subtitle}</p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-[#233230]">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-xs text-[#9C8F84] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>

            {/* Sizes */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#66594F] mb-1.5">
                Size / Option
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                      size === s
                        ? "bg-[#2C8A83] text-white border-[#2C8A83]"
                        : "bg-[#FDFBF7] text-[#233230] border-[#E7DDD1]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#66594F]">
                Color:
              </span>
              <div className="flex items-center gap-1.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    title={c.name}
                    className={`w-5 h-5 rounded-full border cursor-pointer ${
                      color === c.name
                        ? "ring-2 ring-[#2C8A83] ring-offset-1 border-white"
                        : "border-[#D6C8B8]"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <ul className="space-y-1 text-[11px] text-[#544A43]">
              {product.highlights.slice(0, 2).map((h) => (
                <li key={h} className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#2C8A83] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => {
                addToCart(product, size, color, 1);
                onClose();
              }}
              className="w-full py-3 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Bag · {formatINR(product.price)}
            </button>
            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="w-full py-2 text-center text-xs font-semibold text-[#ED7B62] hover:underline flex items-center justify-center gap-1"
            >
              View Full Product Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
