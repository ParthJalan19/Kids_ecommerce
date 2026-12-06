"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Leaf,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { formatINR, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";

interface HeroSlide {
  id: string;
  badge: string;
  titleTop: string;
  titleHighlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
  imageAlt: string;
  bgGradient: string;
  titleTopColor: string;
  highlightColor: string;
  ctaBg: string;
  featuredProductSlug: string;
  sealText: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "daughters",
    badge: "Made by a Mother · For Her Two Lovely Daughters",
    titleTop: "Softest Hugs,",
    titleHighlight: "Sweetest Little Joys",
    description:
      "GOTS organic cotton clothes, heirloom plushies & nursery wonders — first tested by my two daughters for moms across India.",
    ctaLabel: "Shop Mom's Picks",
    ctaHref: "/shop",
    secondaryLabel: "Explore Toys",
    secondaryHref: "/shop?category=toys",
    image: "/images/hero-luxury-baby.jpg",
    imageAlt: "Happy baby in organic knitwear with heirloom wooden toys",
    bgGradient: "from-[#FFF1E6] via-[#FFF6F1] to-[#FCEBF1]",
    titleTopColor: "text-[#1A6561]",
    highlightColor: "text-[#EC6E55]",
    ctaBg: "bg-[#2C8A83] hover:bg-[#22716B]",
    featuredProductSlug: "cloud-organic-knit-cardigan",
    sealText: "Mom-Tested & Loved",
  },
  {
    id: "montessori",
    badge: "EN71 Baby-Safe Montessori Play & Plushies",
    titleTop: "Play, Giggle,",
    titleHighlight: "& Grow Naturally",
    description:
      "Hand-sanded untreated beechwood baby gyms, oatmeal plush bunnies & pastel wooden trains that spark joyful curiosity from Day 1.",
    ctaLabel: "Shop Toys & Games",
    ctaHref: "/shop?category=toys",
    secondaryLabel: "Nursery Decor",
    secondaryHref: "/shop?category=nursery",
    image: "/images/prod-wooden-gym.jpg",
    imageAlt: "Montessori Beechwood Baby Play Gym & Wooden Toys",
    bgGradient: "from-[#FFF7D6] via-[#F2FBF7] to-[#E6F4FE]",
    titleTopColor: "text-[#22517A]",
    highlightColor: "text-[#E5842E]",
    ctaBg: "bg-[#ED7B62] hover:bg-[#DA664C]",
    featuredProductSlug: "montessori-beechwood-baby-gym",
    sealText: "100% Baby-Safe Wood",
  },
  {
    id: "travel",
    badge: "Modern Travel Gear & Gentle Baby Care",
    titleTop: "Calm Outings,",
    titleHighlight: "Happy Little Days",
    description:
      "Cabin-fold luxury strollers, ergonomic linen carriers, BPA-free silicone feeding sets & pediatrician-approved oat bath rituals.",
    ctaLabel: "Explore Baby Gear",
    ctaHref: "/shop?category=gear",
    secondaryLabel: "Bath & Skincare",
    secondaryHref: "/shop?category=bath-care",
    image: "/images/cat-gear.jpg",
    imageAlt: "Modern Luxury Compact Baby Stroller & Travel Gear",
    bgGradient: "from-[#EFEBFD] via-[#FFF4F7] to-[#E5F8F4]",
    titleTopColor: "text-[#5146A6]",
    highlightColor: "text-[#DE5A84]",
    ctaBg: "bg-[#6C62C9] hover:bg-[#594FB6]",
    featuredProductSlug: "atelier-sage-compact-luxury-stroller",
    sealText: "Zero-Toxin Promise",
  },
  {
    id: "gifting",
    badge: "Luxury Baby Shower & Newborn Gift Trunks",
    titleTop: "Thoughtful Gifts,",
    titleHighlight: "Wrapped in Love",
    description:
      "Handwoven wicker keepsake hampers filled with organic cotton blankets, cuddle bunnies & botanical baby care — ready to gift.",
    ctaLabel: "Shop Nursery & Gifts",
    ctaHref: "/shop?category=nursery",
    secondaryLabel: "Shop Feeding Sets",
    secondaryHref: "/shop?category=feeding",
    image: "/images/why-basket.jpg",
    imageAlt: "Luxury Newborn Keepsake Gift Basket",
    bgGradient: "from-[#FCE9F1] via-[#FFF8EC] to-[#E4F6F1]",
    titleTopColor: "text-[#B53D69]",
    highlightColor: "text-[#2C8A83]",
    ctaBg: "bg-[#E4668C] hover:bg-[#CE5076]",
    featuredProductSlug: "grand-welcome-baby-wicker-hamper",
    sealText: "Gift Box Included",
  },
];

export function HeroSection() {
  const { addToCart } = useStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () =>
    setActiveIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setActiveIdx((i) => (i + 1) % HERO_SLIDES.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const delta = e.changedTouches[0].clientX - touchStartX.current;
      if (delta > 45) prevSlide();
      else if (delta < -45) nextSlide();
    }
    touchStartX.current = null;
    setPaused(false);
  };

  return (
    <section
      className="relative w-full overflow-hidden select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="Featured Collections"
    >
      {/* True Horizontal Auto-Scrolling Slide Track (Zero Dead Side Margins) */}
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${activeIdx * 100}%)` }}
      >
        {HERO_SLIDES.map((slide) => {
          const featuredProduct =
            PRODUCTS.find((p) => p.slug === slide.featuredProductSlug) ||
            PRODUCTS[0];

          return (
            <div
              key={slide.id}
              className={`w-full shrink-0 bg-gradient-to-r ${slide.bgGradient} relative`}
            >
              {/* Soft Ambient Blobs */}
              <div className="pointer-events-none absolute -top-12 left-10 w-60 h-60 rounded-full bg-white/40 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-12 right-1/3 w-64 h-64 rounded-full bg-[#FFE28A]/25 blur-3xl" />

              <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 md:px-14 lg:px-16 xl:px-20 pt-5 pb-12 sm:pt-8 sm:pb-14 lg:py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 xl:gap-10 items-center">
                  {/* Left Copy */}
                  <div className="lg:col-span-6 order-2 lg:order-1 text-center lg:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-white text-[10px] sm:text-xs font-bold text-[#DC654A] mb-3 shadow-xs">
                      <Heart className="w-3.5 h-3.5 fill-[#EC6E8D] text-[#EC6E8D] shrink-0" />
                      <span>{slide.badge}</span>
                    </div>

                    <h1 className="font-display text-3xl sm:text-5xl lg:text-[62px] font-bold leading-[1.03] tracking-tight">
                      <span className={slide.titleTopColor}>
                        {slide.titleTop}
                      </span>
                      <br />
                      <span className={slide.highlightColor}>
                        {slide.titleHighlight}
                      </span>
                    </h1>

                    <p className="mt-3 text-xs sm:text-base text-[#544A43] leading-relaxed max-w-lg mx-auto lg:mx-0">
                      {slide.description}
                    </p>

                    {/* Thumb-Friendly CTAs (Wraps cleanly on 360px phones) */}
                    <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
                      <Link
                        href={slide.ctaHref}
                        className={`inline-flex items-center justify-center gap-2 ${slide.ctaBg} text-white px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5`}
                      >
                        {slide.ctaLabel}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href={slide.secondaryHref}
                        className="inline-flex items-center justify-center gap-2 bg-white/95 hover:bg-white text-[#233230] border border-[#E6DACF] hover:border-[#2C8A83] px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition"
                      >
                        {slide.secondaryLabel}
                      </Link>
                    </div>

                    {/* Colorful Trust Pills */}
                    <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[10px] sm:text-xs font-semibold">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#DDF4EE] text-[#1A6561]">
                        <Leaf className="w-3.5 h-3.5" /> 100% Organic Cotton
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF2C6] text-[#A87200]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Pediatrician Safe
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FCE5EE] text-[#C64571]">
                        <Sparkles className="w-3.5 h-3.5" /> Free Shipping ₹2,499+
                      </span>
                    </div>
                  </div>

                  {/* Right Full-Bleed Soft-Rounded Image Stage (Responsive aspect ratio on mobile/tablet, crisp height on laptop) */}
                  <div className="lg:col-span-6 order-1 lg:order-2 relative">
                    <div className="relative rounded-[24px] sm:rounded-[34px] overflow-hidden border-4 border-white shadow-xl aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[390px] xl:h-[440px] bg-white">
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        className="w-full h-full object-cover object-center"
                      />

                      {/* Floating Seal */}
                      <div className="hidden sm:flex absolute top-4 right-4 w-22 h-22 rounded-full bg-gradient-to-br from-[#FFF9E6] to-[#FCE9F1] border-2 border-white shadow-lg flex-col items-center justify-center text-center p-2 animate-float-slow">
                        <span className="font-display text-[11px] font-bold text-[#1F6E6A] leading-tight">
                          {slide.sealText}
                        </span>
                        <Heart className="w-3 h-3 fill-[#ED7458] text-[#ED7458] mt-0.5" />
                      </div>

                      {/* Floating Spotlight Product Card */}
                      {featuredProduct && (
                        <div className="hidden sm:flex absolute bottom-4 left-4 w-72 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 border border-white shadow-xl items-center gap-3 animate-float-delayed">
                          <Link
                            href={`/product/${featuredProduct.slug}`}
                            className="w-12 h-12 rounded-xl overflow-hidden bg-[#FAF7F2] shrink-0"
                          >
                            <img
                              src={featuredProduct.image}
                              alt={featuredProduct.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 text-[10px] font-bold text-[#2C8A83]">
                              <Star className="w-3 h-3 fill-[#F5B731] text-[#F5B731]" />
                              <span>Mom&apos;s Favorite</span>
                            </div>
                            <Link
                              href={`/product/${featuredProduct.slug}`}
                              className="block text-xs font-bold text-[#233230] truncate hover:text-[#2C8A83]"
                            >
                              {featuredProduct.name}
                            </Link>
                            <p className="text-xs font-bold text-[#ED7256]">
                              {formatINR(featuredProduct.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(
                                featuredProduct,
                                featuredProduct.sizes[0],
                                featuredProduct.colors[0]?.name || "Signature",
                                1
                              )
                            }
                            aria-label="Quick add spotlight product"
                            className="w-9 h-9 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white flex items-center justify-center shrink-0 transition cursor-pointer shadow-sm"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edge Left/Right Carousel Arrows (Desktop) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#EFE4D6] shadow-md items-center justify-center text-[#1F4A47] hover:text-[#2C8A83] transition cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-[#EFE4D6] shadow-md items-center justify-center text-[#1F4A47] hover:text-[#2C8A83] transition cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Bottom Floating Progress Dots */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/85 backdrop-blur-xs px-3 py-1.5 rounded-full shadow-xs border border-white">
        {HERO_SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === activeIdx
                ? "w-8 bg-[#2C8A83]"
                : "w-2 bg-[#D6CEC5] hover:bg-[#2C8A83]/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
