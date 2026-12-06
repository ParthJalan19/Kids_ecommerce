"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Heart, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, formatINR, PRODUCTS } from "@/lib/catalog";
import { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { BackButton } from "./BackButton";
import { useStore } from "@/context/StoreContext";

export function ShopClient() {
  const searchParams = useSearchParams();
  const { wishlist } = useStore();

  const paramCat = searchParams.get("category") || "all";
  const paramFilter = searchParams.get("filter") || "";
  const paramQuery = searchParams.get("q") || "";

  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState(paramCat);
  const [onlyNew, setOnlyNew] = useState(paramFilter === "new");
  const [onlyWishlist, setOnlyWishlist] = useState(paramFilter === "wishlist");
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [searchQuery, setSearchQuery] = useState(paramQuery);

  // Fetch live catalog (includes any products added or updated in /admin)
  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.products) && d.products.length > 0) {
          setCatalogProducts(d.products);
        }
      })
      .catch(() => {});
  }, []);

  // Sync state whenever URL query params change (e.g., clicking Navbar links while on /shop)
  useEffect(() => {
    setSelectedCategory(paramCat);
    setOnlyNew(paramFilter === "new");
    setOnlyWishlist(paramFilter === "wishlist");
    setSearchQuery(paramQuery);
  }, [paramCat, paramFilter, paramQuery]);

  const filteredProducts = useMemo(() => {
    let list = [...catalogProducts];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (onlyNew) {
      list = list.filter((p) => p.newArrival);
    }
    if (onlyWishlist) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    list = list.filter((p) => p.price <= maxPrice);

    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [
    catalogProducts,
    selectedCategory,
    onlyNew,
    onlyWishlist,
    maxPrice,
    sortBy,
    searchQuery,
    wishlist,
  ]);

  const activeCategoryObj = CATEGORIES.find((c) => c.slug === selectedCategory);

  const resetFilters = () => {
    setSelectedCategory("all");
    setOnlyNew(false);
    setOnlyWishlist(false);
    setMaxPrice(20000);
    setSortBy("featured");
    setSearchQuery("");
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-4">
        <BackButton fallbackHref="/" label="Back to Home" />
      </div>

      {/* Colorful Header Banner */}
      <div className="bg-gradient-to-r from-[#E3F5F2] via-[#FFF6EC] to-[#FCEBF1] border border-[#E5EDE9] rounded-3xl p-6 sm:p-9 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#2C8A83] font-bold mb-1">
            Aaroha Kids &amp; Baby Boutique
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F4A47]">
            {onlyWishlist
              ? "Your Saved Wishlist"
              : searchQuery
              ? `Search: "${searchQuery}"`
              : activeCategoryObj
              ? activeCategoryObj.name
              : onlyNew
              ? "New Arrivals"
              : "All Luxury Collections"}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C534C] mt-1.5 max-w-xl">
            {activeCategoryObj
              ? activeCategoryObj.description
              : "Thoughtfully crafted organic baby clothes, Montessori wooden toys, heirloom plushies, nursery decor, feeding sets, strollers & organic skincare."}
          </p>
        </div>

        <div className="text-xs sm:text-sm font-semibold text-[#1F6E6A] bg-white px-4 py-2.5 rounded-2xl border border-[#DCEEEB] shrink-0 self-start md:self-center shadow-2xs">
          Showing <strong>{filteredProducts.length}</strong> products
        </div>
      </div>

      {/* Category Pills & Controls (Swipeable on Mobile) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-7">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setOnlyWishlist(false);
              setOnlyNew(false);
              setSearchQuery("");
            }}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              selectedCategory === "all" && !onlyWishlist && !onlyNew && !searchQuery
                ? "bg-[#2C8A83] text-white shadow-xs"
                : "bg-white border border-[#E7DDD1] text-[#5C534C] hover:border-[#2C8A83]"
            }`}
          >
            All ({PRODUCTS.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setOnlyWishlist(false);
                setOnlyNew(false);
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-[#ED7B62] text-white shadow-xs"
                  : "bg-white border border-[#E7DDD1] text-[#5C534C] hover:border-[#ED7B62]"
              }`}
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        {/* Sort & Price Slider */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white border border-[#E7DDD1] rounded-full px-3.5 py-1.5 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#2C8A83]" />
            <span className="text-[#5C534C]">Up to {formatINR(maxPrice)}</span>
            <input
              type="range"
              min={2000}
              max={20000}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-20 accent-[#2C8A83]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="bg-white border border-[#E7DDD1] rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#233230] focus:outline-none focus:border-[#2C8A83]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          {(selectedCategory !== "all" ||
            onlyNew ||
            onlyWishlist ||
            maxPrice < 20000 ||
            searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#E86F54] hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Responsive 2-Column Mobile Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EFE4D6] p-10 text-center space-y-3">
          {onlyWishlist && (
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FCE5EE] text-[#EC5C87] flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
          )}
          <h2 className="font-display text-2xl font-semibold text-[#1F4A47]">
            {onlyWishlist
              ? "Your wishlist is empty"
              : "No matching products found"}
          </h2>
          <p className="text-sm text-[#66594F] max-w-md mx-auto">
            {onlyWishlist
              ? "Tap the heart icon on any item you love to save it here for later."
              : "Try adjusting your price range, search keyword, or category filters."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-6 py-2.5 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-xs font-semibold transition cursor-pointer"
          >
            Browse All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
