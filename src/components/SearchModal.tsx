"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES, formatINR, PRODUCTS } from "@/lib/catalog";

export function SearchModal() {
  const router = useRouter();
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (!searchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center pt-16 sm:pt-24 px-4 no-print">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-[#FDFBF7] rounded-3xl shadow-2xl border border-[#EFE4D6] overflow-hidden">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-5 py-4 bg-white border-b border-[#EFE4D6]"
        >
          <Search className="w-5 h-5 text-[#2C8A83]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wooden baby gym, plush bunny, organic cardigan, stroller..."
            className="flex-1 bg-transparent text-sm sm:text-base focus:outline-none text-[#233230]"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#F4EBE0]"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-5">
          {/* Colorful Quick Category Chips */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                onClick={() => setSearchOpen(false)}
                className="text-xs px-3 py-1.5 rounded-full font-semibold text-[#233230] border border-white hover:border-[#2C8A83] transition"
                style={{ backgroundColor: cat.accentBg }}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-[#73665C] mb-3 font-semibold">
              {query.trim()
                ? `Matching Products (${results.length})`
                : "Trending Picks"}
            </p>
            {results.length === 0 ? (
              <p className="text-sm text-[#73665C] py-6 text-center">
                No products found for &ldquo;{query}&rdquo;. Try searching for
                Bunny, Gym, Cardigan, Stroller, or Silicone.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#EFE4D6] hover:border-[#2C8A83] transition"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#FAF7F2]"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#233230] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#73665C] truncate">
                        {product.subtitle}
                      </p>
                      <p className="text-sm font-bold text-[#2C8A83] mt-0.5">
                        {formatINR(product.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
