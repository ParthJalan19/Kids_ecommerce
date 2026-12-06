"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send, ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BRAND, CATEGORIES } from "@/lib/catalog";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="no-print">
      {/* Compact Teal-Mint Newsletter Band */}
      <section className="bg-gradient-to-r from-[#28847E] via-[#349B94] to-[#49ADA5] text-white py-6 sm:py-9 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6">
          <div className="text-center lg:text-left max-w-md">
            <h2 className="font-display text-2xl sm:text-4xl font-semibold">
              Let&apos;s Stay in Touch!
            </h2>
            <p className="text-[11px] sm:text-sm text-[#E5FAF8] mt-0.5">
              Get new organic arrivals &amp; 10% off your first order!
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="bg-white/15 border border-white/30 rounded-2xl p-3 text-xs sm:text-sm text-center">
                Welcome! Use code{" "}
                <strong className="text-[#FFE596]">WELCOME10</strong> at
                checkout.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-row gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 px-4 py-2.5 sm:py-3 rounded-full bg-white text-[#233230] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FFE596]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 bg-[#ED7B62] hover:bg-[#DC674D] text-white font-semibold px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm transition shadow-sm shrink-0 cursor-pointer"
                >
                  <span>Join</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Main Footer Grid (Short & Neat 2-Col on Mobile, Full 4-Col on Desktop) */}
      <div className="bg-[#FDFBF7] border-t border-[#EFE4D6] py-7 sm:py-11 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-2.5">
            <BrandLogo />
            <p className="text-xs sm:text-sm text-[#66594F] leading-relaxed">
              Founded by a mother for her two lovely daughters — organic baby
              clothes, Montessori toys, nursery &amp; gentle skincare across
              India.
            </p>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#1F6E6A] font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#ED7B62]" />
              <span>GOTS Organic · EN71 &amp; BPA-Free Certified</span>
            </div>
          </div>

          {/* Categories + Customer Service side-by-side even on mobile! */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4 sm:gap-6">
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#1F4A47] mb-2.5">
                Shop
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#66594F]">
                <li>
                  <Link href="/shop" className="hover:text-[#2C8A83] transition">
                    All Products
                  </Link>
                </li>
                {CATEGORIES.slice(0, 5).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/shop?category=${cat.slug}`}
                      className="hover:text-[#2C8A83] transition"
                    >
                      {cat.shortName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#1F4A47] mb-2.5">
                Help &amp; Care
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#66594F]">
                <li>
                  <Link
                    href="/orders"
                    className="hover:text-[#2C8A83] transition"
                  >
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link
                    href="/checkout"
                    className="hover:text-[#2C8A83] transition"
                  >
                    Checkout
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?filter=wishlist"
                    className="hover:text-[#2C8A83] transition"
                  >
                    Wishlist
                  </Link>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#2C8A83] transition">
                    FAQs &amp; Returns
                  </a>
                </li>
                <li>
                  <a
                    href="/llms.txt"
                    className="hover:text-[#2C8A83] transition"
                  >
                    Brand Info
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Compact Contact Row on Mobile / Full Contact Column on Desktop */}
          <div className="lg:col-span-3">
            <h3 className="hidden lg:block text-[11px] uppercase tracking-[0.16em] font-bold text-[#1F4A47] mb-2.5">
              Contact Us
            </h3>
            <div className="flex flex-wrap lg:flex-col gap-2 lg:gap-2.5 text-xs sm:text-sm text-[#66594F]">
              <a
                href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 lg:p-0 rounded-full lg:rounded-none bg-white lg:bg-transparent border border-[#EFE4D6] lg:border-0 hover:text-[#2C8A83]"
              >
                <Phone className="w-3.5 h-3.5 text-[#2C8A83] shrink-0" />
                <span>{BRAND.phone}</span>
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 lg:p-0 rounded-full lg:rounded-none bg-white lg:bg-transparent border border-[#EFE4D6] lg:border-0 hover:text-[#2C8A83]"
              >
                <Mail className="w-3.5 h-3.5 text-[#7A6FD6] shrink-0" />
                <span>{BRAND.email}</span>
              </a>
              <div className="hidden lg:flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#ED7B62] shrink-0 mt-0.5" />
                <span>{BRAND.address}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Bottom Teal Bar (with safe mobile bottom spacing) */}
      <div className="bg-[#1F6E6A] text-white py-3.5 pb-16 sm:pb-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-center">
          <p className="text-[11px] sm:text-xs text-[#DDF4EE] text-center">
            © 2026 {BRAND.name} · Made with ♥ in India
          </p>
        </div>
      </div>
    </footer>
  );
}
