"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

export function HomeFeaturedTabs() {
  const [activeTab, setActiveTab] = useState<string>("all");

  const filtered =
    activeTab === "all"
      ? PRODUCTS.filter((p) => p.featured).slice(0, 8)
      : PRODUCTS.filter((p) => p.category === activeTab).slice(0, 8);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-9">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5 sm:mb-7">
        <div className="text-center md:text-left">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#E86F54] font-bold mb-1">
            Handpicked by a Mom of Two
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F4A47]">
            Best Sellers &amp; Favorites
          </h2>
        </div>

        {/* One-Thumb Swipeable Category Filter Pills on Mobile */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === "all"
                ? "bg-[#2C8A83] text-white shadow-sm"
                : "bg-white/95 border border-[#DCEEEB] text-[#5C534C] hover:border-[#2C8A83]"
            }`}
          >
            Best Sellers
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveTab(cat.slug)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                activeTab === cat.slug
                  ? "bg-[#ED7B62] text-white shadow-sm"
                  : "bg-white/95 border border-[#DCEEEB] text-[#5C534C] hover:border-[#ED7B62]"
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Crisp 2-Column Mobile Grid -> 3-Col Tablet -> 4-Col Desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="mt-8 sm:mt-10 text-center">
        <Link
          href={activeTab === "all" ? "/shop" : `/shop?category=${activeTab}`}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#ED7B62] hover:bg-[#DC674D] text-white text-xs sm:text-sm font-semibold transition shadow-md"
        >
          View All {PRODUCTS.length} Products
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
