"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CATEGORIES } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";

export function Navbar() {
  const { user, cartCount, wishlist, setCartOpen, setSearchOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryHover, setCategoryHover] = useState(false);

  return (
    <header className="sticky top-0 z-50 no-print">
      {/* Vibrant Coral-to-Rose Announcement Ribbon (Idea 3 style) */}
      <div className="bg-gradient-to-r from-[#ED7B62] via-[#E87586] to-[#DC739A] text-white text-[11px] sm:text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="hidden md:flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#FFE596]" />
            Safe. Organic. Luxury Kids &amp; Baby Boutique · India
          </p>
          <p className="mx-auto md:mx-0 text-center font-medium">
            Free Pan-India Shipping above ₹2,499 · Use{" "}
            <span className="bg-white/20 px-1.5 py-0.5 rounded font-bold text-[#FFF5CC]">
              WELCOME10
            </span>{" "}
            for 10% Off
          </p>
          <p className="hidden lg:block font-medium opacity-95">
            30-Day Easy Returns · UPI, Razorpay &amp; COD
          </p>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-[#EFE4D6] shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-1 text-[#233230] hover:text-[#2C8A83]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Logo */}
          <Link href="/" aria-label="Aaroha Home">
            <BrandLogo variant="default" />
          </Link>

          {/* Desktop Navigation (Clean & comfortable from 1024px laptops up) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold text-[#2B3533]"
          >
            <Link href="/" className="hover:text-[#2C8A83] transition py-2">
              Home
            </Link>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCategoryHover(true)}
              onMouseLeave={() => setCategoryHover(false)}
            >
              <button
                type="button"
                onClick={() => setCategoryHover((v) => !v)}
                className="flex items-center gap-1 hover:text-[#2C8A83] transition py-2 cursor-pointer"
              >
                Categories
                <ChevronDown className="w-4 h-4 opacity-70" />
              </button>

              {categoryHover && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[620px]">
                  <div className="bg-white rounded-3xl shadow-2xl border border-[#E9DFD1] p-4 grid grid-cols-2 gap-2.5">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/shop?category=${cat.slug}`}
                        onClick={() => setCategoryHover(false)}
                        className="flex items-center gap-3 p-2.5 rounded-2xl transition group hover:shadow-xs"
                        style={{ backgroundColor: `${cat.accentBg}85` }}
                      >
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-12 h-12 rounded-xl object-cover border border-white shadow-2xs"
                        />
                        <div>
                          <div className="font-semibold text-sm text-[#233230] group-hover:text-[#2C8A83]">
                            {cat.name}
                          </div>
                          <div className="text-xs text-[#66594F] line-clamp-1">
                            {cat.tagline}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link href="/shop" className="hover:text-[#2C8A83] transition py-2">
              Shop All
            </Link>
            <Link
              href="/shop?category=toys"
              className="hover:text-[#E86F54] transition py-2"
            >
              Toys &amp; Games
            </Link>
            <Link
              href="/shop?filter=new"
              className="hover:text-[#2C8A83] transition py-2 flex items-center gap-1.5"
            >
              <span>New Arrivals</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFF2C6] text-[#9A6B00] font-bold">
                New
              </span>
            </Link>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-full hover:bg-[#E3F4F2] text-[#233230] hover:text-[#2C8A83] transition cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <Link
              href="/shop?filter=wishlist"
              className="relative p-2 rounded-full hover:bg-[#FCE5EE] text-[#233230] hover:text-[#DC5C85] transition hidden sm:inline-flex"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#EC648B] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account / Sign In Icon */}
            <Link
              href="/account"
              className="p-2 rounded-full hover:bg-[#FFF2C6] text-[#233230] hover:text-[#B87E00] transition inline-flex items-center justify-center"
              aria-label={user ? `Account (${user.name})` : "Sign In / Register"}
              title={user ? `Signed in as ${user.name}` : "Sign In / Register"}
            >
              {user ? (
                <span className="w-6 h-6 rounded-full bg-[#2C8A83] text-white text-[11px] font-bold flex items-center justify-center">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              ) : (
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </Link>

            {/* Box Icon for Orders (visible on both mobile and desktop) */}
            <Link
              href="/orders"
              className="p-2 rounded-full hover:bg-[#ECE9FC] text-[#233230] hover:text-[#655CC7] transition inline-flex"
              aria-label="My Orders & Tracking"
              title="My Orders & Tracking"
            >
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-1.5 sm:gap-2 bg-[#2C8A83] hover:bg-[#23716B] text-white px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition shadow-sm cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="min-w-4.5 h-4.5 px-1 rounded-full bg-[#FFE28A] text-[#233230] text-[10px] sm:text-xs font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-[100dvh] bg-[#FDFBF7] shadow-2xl flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-[#EFE4D6]">
              <BrandLogo variant="compact" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-full hover:bg-[#F4EBE0]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-5">
              <div className="space-y-1 text-sm">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 rounded-xl font-semibold hover:bg-[#E3F4F2]"
                >
                  Home
                </Link>
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 rounded-xl font-semibold hover:bg-[#E3F4F2]"
                >
                  Shop All
                </Link>
                <Link
                  href="/shop?filter=new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 rounded-xl font-semibold hover:bg-[#FFF2C6]"
                >
                  New Arrivals
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 rounded-xl font-semibold hover:bg-[#FFF2C6]"
                >
                  {user ? `My Account (${user.name})` : "Sign In / Register"}
                </Link>
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 px-3 rounded-xl font-semibold bg-[#ECE9FC] text-[#5146B5]"
                  >
                    Owner Admin Dashboard
                  </Link>
                )}
                <Link
                  href="/shop?filter=wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 rounded-xl font-semibold hover:bg-[#FCE5EE]"
                >
                  Wishlist ({wishlist.length})
                </Link>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#73665C] px-3 mb-2 font-semibold">
                  Categories
                </p>
                <div className="space-y-1.5">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 py-1.5 px-2.5 rounded-xl"
                      style={{ backgroundColor: `${cat.accentBg}80` }}
                    >
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                      <span className="text-sm font-semibold text-[#233230]">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
