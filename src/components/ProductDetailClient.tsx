"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { BackButton } from "./BackButton";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({
  product,
  related,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist } = useStore();

  const [activeImage, setActiveImage] = useState(product.image);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Signature"
  );
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const isWishlisted = wishlist.includes(product.id);

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPincodeResult("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    const isMetro = ["1", "2", "3", "4", "5", "6"].includes(pincode[0]);
    setPincodeResult(
      `Express Air Delivery to ${pincode} in ${
        isMetro ? "2–3 business days" : "4–5 business days"
      } · Cash on Delivery Available ✓`
    );
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    router.push("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 sm:py-12">
      {/* Back Button + Breadcrumb */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <BackButton fallbackHref="/shop" label="Back" />
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-[#6E6259] flex items-center gap-2 min-w-0"
        >
          <Link href="/" className="hover:text-[#2C8A83]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category}`}
            className="capitalize hover:text-[#2C8A83]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-[#233230] font-medium truncate">
            {product.name}
          </span>
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Sticky Gallery on Laptop */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
          <div className="aspect-square max-h-[340px] sm:max-h-none mx-auto w-full rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#F8F3EC] border border-[#EFE4D6] shadow-xs">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.gallery.length > 1 && (
            <div className="flex gap-3">
              {product.gallery.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-24 rounded-2xl overflow-hidden border-2 transition cursor-pointer ${
                    activeImage === img
                      ? "border-[#2E473B]"
                      : "border-[#E9DFD1] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} preview`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Purchase Box */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs uppercase tracking-[0.2em] text-[#9A722E] font-semibold">
                {product.craftOrigin} · SKU {product.sku}
              </span>
              <div className="flex items-center gap-1 text-xs font-semibold">
                <Star className="w-4 h-4 fill-[#C49A52] text-[#C49A52]" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-[#6E6259] font-normal">
                  ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#241D18] leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-[#6E6259] mt-1">{product.subtitle}</p>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pb-5 border-b border-[#E9DFD1]">
            <span className="text-3xl font-bold text-[#241D18]">
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice && (
              <>
                <span className="text-lg text-[#6E6259] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F9EBE6] text-[#B4533C]">
                  Save {formatINR(product.compareAtPrice - product.price)}
                </span>
              </>
            )}
            <span className="text-xs text-[#6E6259] ml-auto">
              Inclusive of all taxes (GST)
            </span>
          </div>

          {/* Color Selector */}
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-[#241D18] mb-2.5">
              Color: <span className="text-[#6E6259] font-normal">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition cursor-pointer ${
                    selectedColor === c.name
                      ? "border-[#2E473B] bg-[#E8EFE9]/60 text-[#2E473B]"
                      : "border-[#E9DFD1] bg-white text-[#6E6259]"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/10"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#241D18]">
                Select Age / Size:{" "}
                <span className="text-[#2E473B]">{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A722E] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-16 px-4 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    selectedSize === size
                      ? "bg-[#2E473B] text-[#FBF8F3] border-[#2E473B]"
                      : "bg-white text-[#241D18] border-[#E9DFD1] hover:border-[#2E473B]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            {sizeGuideOpen && (
              <div className="mt-3 p-4 rounded-2xl bg-[#F4EDE2] border border-[#E9DFD1] text-xs space-y-1.5">
                <p className="font-semibold text-[#241D18]">
                  Aaroha Indian Kidswear Fit Guide
                </p>
                <p className="text-[#6E6259]">
                  0-6M (Height 60–68 cm) · 1-2Y (80–92 cm) · 2-4Y (92–104 cm) ·
                  4-6Y (104–116 cm) · 6-8Y (116–128 cm) · 8-10Y (128–140 cm).
                  All festive garments include an extra 2-inch growth margin.
                </p>
              </div>
            )}
          </div>

          {/* Quantity + Add to Cart / Buy Now */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="inline-flex items-center justify-between border border-[#E9DFD1] bg-white rounded-full px-3 py-2 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1 hover:text-[#2E473B]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-semibold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-1 hover:text-[#2E473B]"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart(product, selectedSize, selectedColor, quantity)
              }
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#2C8A83] hover:bg-[#23716B] text-white py-3.5 px-6 rounded-full text-sm font-semibold transition shadow-md cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Bag
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-2 bg-[#ED7B62] hover:bg-[#DC674D] text-white py-3.5 px-6 rounded-full text-sm font-semibold transition cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className="p-3.5 rounded-full border border-[#E9DFD1] bg-white hover:border-[#D48265] transition cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted
                    ? "fill-[#D48265] text-[#D48265]"
                    : "text-[#241D18]"
                }`}
              />
            </button>
          </div>

          {/* Indian Pincode Delivery & COD Checker */}
          <div className="bg-white rounded-2xl border border-[#E9DFD1] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#241D18] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#C49A52]" />
              Check Delivery &amp; Cash on Delivery Availability
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Indian Pincode (e.g. 400001)"
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-[#E9DFD1] bg-[#FBF8F3] focus:outline-none focus:border-[#2E473B]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#241D18] text-white text-xs font-semibold hover:bg-[#2E473B] transition"
              >
                Check
              </button>
            </form>
            {pincodeResult && (
              <p className="text-xs text-[#2E473B] font-medium">
                {pincodeResult}
              </p>
            )}
          </div>

          {/* Description & Craft Details */}
          <div className="space-y-4 pt-2">
            <p className="text-sm text-[#4A4038] leading-relaxed">
              {product.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-start gap-2 text-xs text-[#241D18]"
                >
                  <Check className="w-4 h-4 text-[#2E473B] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E9DFD1] text-[11px] text-[#6E6259]">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#C49A52] shrink-0" />
                <span>Insured Air Shipping</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-[#C49A52] shrink-0" />
                <span>15-Day Easy Exchange</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C49A52] shrink-0" />
                <span>100% Authentic Craft</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#E9DFD1]">
          <h2 className="font-display text-3xl font-semibold text-[#1F4A47] mb-6">
            Moms Also Loved
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className="bg-white rounded-2xl border border-[#EFE4D6] overflow-hidden hover:shadow-md transition group"
              >
                <div className="aspect-square bg-[#F8F3EC] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <p className="font-semibold text-xs sm:text-sm text-[#233230] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#2C8A83] mt-1">
                    {formatINR(item.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* One-Thumb Sticky Mobile Buy Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 sm:hidden bg-white/95 backdrop-blur-md border-t border-[#EFE4D6] px-3 py-2.5 shadow-2xl no-print">
        <div className="flex items-center gap-2">
          <div className="pr-1">
            <p className="text-[10px] text-[#73665C] leading-none">Total</p>
            <p className="font-bold text-base text-[#233230]">
              {formatINR(product.price * quantity)}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              addToCart(product, selectedSize, selectedColor, quantity)
            }
            className="flex-1 py-2.5 px-3 rounded-full bg-[#2C8A83] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Bag
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="py-2.5 px-4 rounded-full bg-[#ED7B62] text-white text-xs font-bold flex items-center justify-center gap-1 shadow-sm cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
