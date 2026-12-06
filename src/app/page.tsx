import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Heart,
  Leaf,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { CATEGORIES, FAQS, PRODUCTS, TESTIMONIALS } from "@/lib/catalog";
import { HomeFeaturedTabs } from "@/components/HomeFeaturedTabs";
import { HeroSection } from "@/components/HeroSection";
import { MomFaqSection } from "@/components/MomFaqSection";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { WaveDivider } from "@/components/WaveDivider";
import { JsonLd } from "@/components/JsonLd";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const MARQUEE_ITEMS = [
  "Founded by a Mother for Her Two Lovely Daughters",
  "100% GOTS Organic Cotton",
  "EN71 Certified Montessori Wood",
  "LFGB BPA-Free Platinum Silicone",
  "Free Pan-India Shipping above ₹2,499",
  "Razorpay · UPI QR · Cards · Bank Transfer · COD",
  "30-Day Easy Doorstep Returns",
];

const AGE_MILESTONES = [
  {
    age: "0–6 Months",
    title: "Newborn Snuggles",
    desc: "Organic rompers, swaddles, crib mobiles & bath rituals",
    href: "/shop?category=nursery",
    bg: "from-[#FFF3CB] to-[#FFE9B8]",
    accent: "text-[#A67100]",
  },
  {
    age: "6–12 Months",
    title: "Sit, Crawl & Taste",
    desc: "Silicone feeding sets, baby gyms & cuddle plushies",
    href: "/shop?category=feeding",
    bg: "from-[#FCE7F0] to-[#FAD7E7]",
    accent: "text-[#B83B68]",
  },
  {
    age: "1–3 Years",
    title: "First Steps & Play",
    desc: "Wooden trains, linen overalls & compact strollers",
    href: "/shop?category=toys",
    bg: "from-[#DFF6F0] to-[#C9EFE5]",
    accent: "text-[#17645F]",
  },
  {
    age: "3–6 Years",
    title: "Little Explorers",
    desc: "Organic knits, floral dresses & travel totes",
    href: "/shop?category=clothing",
    bg: "from-[#EFEBFD] to-[#E1DBFB]",
    accent: "text-[#5146B5]",
  },
];

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      <JsonLd data={faqJsonLd} />

      {/* 1. SEAMLESS FULL-BLEED DREAMY HERO (#FFF4EE) */}
      <HeroSection />

      {/* Soft Marquee Flowing Ribbon */}
      <div className="bg-gradient-to-r from-[#2C8A83] via-[#3A9D96] to-[#2C8A83] text-white py-2.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-8 text-xs font-semibold tracking-wide">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-2.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#FFE596]" />
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. SHOP BY CATEGORY (#FFFDF9 Cloud Ivory) */}
      <div className="bg-[#FFFDF9]">
        <RevealOnScroll>
          <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-7 pb-5 sm:py-10">
            <div className="text-center max-w-xl mx-auto mb-5 sm:mb-7">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#2C8A83] font-bold mb-1">
                Everything Cute &amp; Safe · {PRODUCTS.length} Products
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F4A47]">
                Shop by Category
              </h2>
              <p className="text-xs sm:text-sm text-[#66594F] mt-1.5">
                Clothes, Montessori toys, nursery decor, feeding sets, strollers
                &amp; gentle skincare.
              </p>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/shop?category=${cat.slug}`}
                  className="group rounded-2xl sm:rounded-3xl p-2 sm:p-3 border-2 border-white hover:border-[#2C8A83] hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center shadow-xs"
                  style={{ backgroundColor: cat.accentBg }}
                >
                  <div className="w-full aspect-square rounded-xl sm:rounded-2xl overflow-hidden bg-white mb-2 sm:mb-3 shadow-2xs">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="font-bold text-[11px] sm:text-sm text-[#233230] group-hover:text-[#1F6E6A] leading-tight">
                    {cat.shortName}
                  </h3>
                  <span className="text-[9px] sm:text-[11px] font-semibold text-[#2C8A83] mt-0.5 hidden sm:inline-flex items-center gap-0.5">
                    Shop Now <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        {/* Dynamic Auto-Scrolling Live Product Showcase Strip removed per user request */}
      </div>

      {/* Smooth Organic Wave: Cloud Ivory -> Soft Mint Mist */}
      <WaveDivider fromColor="#FFFDF9" toColor="#F0FAF7" />

      {/* 3. FEATURED PRODUCTS (#F0FAF7 Soft Mint Mist) */}
      <div className="bg-[#F0FAF7]">
        <RevealOnScroll>
          <HomeFeaturedTabs />
        </RevealOnScroll>
      </div>

      {/* Smooth Organic Wave: Soft Mint Mist -> Soft Rose Blush */}
      <WaveDivider fromColor="#F0FAF7" toColor="#FFF3F6" flip />

      {/* 4. HEARTFELT FOUNDER STORY: MADE BY A MOTHER FOR HER 2 LOVELY DAUGHTERS (#FFF3F6) */}
      <div className="bg-[#FFF3F6]">
        <RevealOnScroll>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-11">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Cute Rounded Photo Collage */}
              <div className="lg:col-span-5 relative">
                <div className="relative rounded-[32px] sm:rounded-[40px] overflow-hidden border-4 border-white shadow-xl aspect-[4/3] sm:aspect-square bg-white">
                  <img
                    src="/images/why-basket.jpg"
                    alt="Handpicked organic baby clothes, bunny plush and natural care essentials chosen by a mother"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm rounded-2xl p-3 sm:p-4 shadow-md flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#FCE5EE] text-[#DC5C85] flex items-center justify-center shrink-0">
                      <Heart className="w-5 h-5 fill-[#DC5C85]" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs sm:text-sm font-bold text-[#233230]">
                        First Tested by My Two Daughters
                      </p>
                      <p className="text-[11px] text-[#66594F]">
                        Only the softest, safest pieces make it to Aaroha.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warm Mother's Note Copy */}
              <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#D64B77] text-xs font-bold shadow-2xs">
                  <Heart className="w-3.5 h-3.5 fill-[#EC5C87] text-[#EC5C87]" />
                  A Note From Our Founder · Mom of Two Daughters
                </div>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1F4A47] leading-tight">
                  Born From a Mother&apos;s Love for Her{" "}
                  <span className="italic text-[#E4668C]">
                    Two Lovely Daughters
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-[#594D46] leading-relaxed">
                  &ldquo;When I became a mother to my two little girls, I spent
                  countless nights searching for clothes that never itched,
                  wooden toys free of harsh paints, and skincare gentle enough
                  for newborn cheeks. Aaroha began at our nursery table — every
                  single cardigan, bunny, swaddle, and feeding bowl is lovingly
                  chosen the exact way I choose for my own daughters.&rdquo;
                </p>

                {/* 4 Cute Mom-Promise Tiles (Stack cleanly on 360px phones, side-by-side on sm+/laptop) */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1 text-left">
                  {[
                    {
                      icon: Leaf,
                      title: "100% Organic & Zero-Itch",
                      sub: "GOTS cotton gentle on newborn skin",
                      color: "bg-[#DDF4EE] text-[#1F6E6A]",
                    },
                    {
                      icon: ShieldCheck,
                      title: "Non-Toxic & Certified",
                      sub: "EN71 wood & BPA-free silicone",
                      color: "bg-[#FFF2C6] text-[#B87E00]",
                    },
                    {
                      icon: Baby,
                      title: "Pediatrician Approved",
                      sub: "0% parabens, sulfates or dyes",
                      color: "bg-white text-[#DC5C85]",
                    },
                    {
                      icon: Truck,
                      title: "Easy Indian Checkout",
                      sub: "Razorpay, UPI, Cards, NEFT & COD",
                      color: "bg-[#ECE9FC] text-[#655CC7]",
                    },
                  ].map((p) => (
                    <div
                      key={p.title}
                      className="flex flex-col sm:flex-row items-start gap-2 sm:gap-2.5 bg-white/90 rounded-2xl p-3 sm:p-3.5 shadow-2xs"
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${p.color}`}
                      >
                        <p.icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#233230] leading-snug">
                          {p.title}
                        </p>
                        <p className="text-[10px] sm:text-[11px] text-[#66594F] leading-snug mt-0.5">
                          {p.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 bg-[#E4668C] hover:bg-[#D15178] text-white px-7 py-3 rounded-full text-xs sm:text-sm font-semibold transition shadow-md"
                  >
                    Shop Mom&apos;s Favorites
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <p className="font-display italic text-lg text-[#7A5E56]">
                    — With love, Founder &amp; Mama of 2 ♥
                  </p>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* Dynamic Auto-Scrolling Live Product Showcase Strip removed per user request */}
      </div>

      {/* Smooth Organic Wave: Soft Rose Blush -> Warm Buttercup Cream */}
      <WaveDivider fromColor="#FFF3F6" toColor="#FFFBF0" />

      {/* 5. SHOP BY LITTLE MILESTONE (#FFFBF0 Buttercup Cream) */}
      <div className="bg-[#FFFBF0]">
        <RevealOnScroll>
          <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7 sm:py-10">
            <div className="text-center max-w-xl mx-auto mb-7">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C68A00] font-bold mb-1">
                Growing Together
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F4A47]">
                Shop by Little Milestone
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {AGE_MILESTONES.map((m) => (
                <Link
                  key={m.age}
                  href={m.href}
                  className={`group rounded-2xl sm:rounded-3xl p-4 sm:p-6 bg-gradient-to-br ${m.bg} border-2 border-white hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex flex-col justify-between min-h-[140px] shadow-xs`}
                >
                  <div>
                    <span
                      className={`inline-block text-[10px] sm:text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/90 ${m.accent} mb-2`}
                    >
                      {m.age}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#233230]">
                      {m.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#544A43] mt-1 leading-relaxed">
                      {m.desc}
                    </p>
                  </div>
                  <span
                    className={`mt-3 inline-flex items-center gap-1 text-xs font-bold ${m.accent} group-hover:translate-x-1 transition`}
                  >
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>

            {/* Inline Seamless Trust Strip */}
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Safe & Non-Toxic",
                  sub: "100% baby-safe",
                  bg: "bg-[#DDF4EE] text-[#1F6E6A]",
                },
                {
                  icon: Truck,
                  title: "Free Delivery",
                  sub: "Above ₹2,499 across India",
                  bg: "bg-white text-[#C68A00]",
                },
                {
                  icon: RefreshCw,
                  title: "30-Day Returns",
                  sub: "Easy doorstep pickup",
                  bg: "bg-[#ECE9FC] text-[#655CC7]",
                },
                {
                  icon: Star,
                  title: "4.9★ Rated",
                  sub: "5,000+ happy moms",
                  bg: "bg-[#FCE5EE] text-[#DC5C85]",
                },
              ].map((b) => (
                <div
                  key={b.title}
                  className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-2 sm:gap-2.5 bg-white/90 rounded-2xl p-3 sm:p-4 shadow-2xs"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${b.bg}`}
                  >
                    <b.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#233230]">
                      {b.title}
                    </p>
                    <p className="text-[10px] sm:text-xs text-[#66594F]">
                      {b.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>

        {/* Dynamic Auto-Scrolling Live Product Showcase Strip removed per user request */}
      </div>

      {/* Smooth Organic Wave: Buttercup Cream -> Dreamy Lavender Cloud */}
      <WaveDivider fromColor="#FFFBF0" toColor="#F6F3FE" flip />

      {/* 6. LOVED BY MOMS & FAQs (#F6F3FE Dreamy Lavender Cloud) */}
      <div className="bg-[#F6F3FE]">
        <RevealOnScroll>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-4 sm:pt-10">
            <div className="text-center max-w-xl mx-auto mb-8">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#7A6FD6] font-bold mb-1">
                From One Mother to Another
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F4A47]">
                Loved by Moms Across India
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {TESTIMONIALS.map((t, i) => {
                const topBorders = [
                  "border-t-[#2C8A83]",
                  "border-t-[#EC5C87]",
                  "border-t-[#7A6FD6]",
                ];
                return (
                  <div
                    key={t.name}
                    className={`bg-white rounded-3xl p-5 sm:p-6 border-2 border-white border-t-4 ${topBorders[i % 3]} flex flex-col justify-between shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-300`}
                  >
                    <div>
                      <span className="font-display text-4xl text-[#ED7B62] leading-none block mb-1">
                        &ldquo;
                      </span>
                      <p className="text-xs sm:text-sm text-[#4F433B] leading-relaxed">
                        {t.quote}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#F4ECE2] flex items-center justify-between">
                      <div>
                        <p className="font-bold text-sm text-[#233230]">
                          {t.name}
                        </p>
                        <p className="text-[11px] text-[#73665C]">
                          {t.child} · {t.city}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3.5 h-3.5 fill-[#F5B731] text-[#F5B731]"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </RevealOnScroll>

        {/* Upgraded Interactive Mom's Quick Questions & Concierge */}
        <RevealOnScroll>
          <MomFaqSection />
        </RevealOnScroll>

        {/* Dynamic Auto-Scrolling Live Product Showcase Strip removed per user request */}
      </div>

      {/* Smooth Organic Wave straight into Teal Footer */}
      <WaveDivider fromColor="#F6F3FE" toColor="#28847E" />
    </div>
  );
}
