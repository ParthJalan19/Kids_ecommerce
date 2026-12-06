"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  CreditCard,
  Gift,
  Heart,
  Leaf,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Ruler,
  Truck,
} from "lucide-react";
import { BRAND, FAQS } from "@/lib/catalog";

const FAQ_ICONS = [
  { icon: Leaf, bg: "bg-[#DDF4EE] text-[#1F6E6A]" },
  { icon: CreditCard, bg: "bg-[#FFF2C6] text-[#B87E00]" },
  { icon: Truck, bg: "bg-[#E1F1FD] text-[#226699]" },
  { icon: RefreshCw, bg: "bg-[#ECE9FC] text-[#655CC7]" },
  { icon: Ruler, bg: "bg-[#FFE8DC] text-[#D4623F]" },
  { icon: Gift, bg: "bg-[#FCE5EE] text-[#D64B77]" },
];

export function MomFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-8 sm:pb-14"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left Mama Concierge Intro Card */}
        <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#655CC7] text-xs font-bold shadow-2xs">
            <Heart className="w-3.5 h-3.5 fill-[#EC5C87] text-[#EC5C87]" />
            Mama Care Concierge
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#1F4A47] leading-tight">
            Mom&apos;s Quick{" "}
            <span className="italic text-[#7A6FD6]">Questions</span>
          </h2>

          <p className="text-xs sm:text-sm text-[#5C534C] leading-relaxed max-w-md mx-auto lg:mx-0">
            Everything you want to know about newborn safety, organic fabrics,
            sizing, Pan-India air delivery, and hassle-free returns — answered
            honestly from one mother to another.
          </p>

          {/* Warm Direct Help Card */}
          <div className="bg-gradient-to-br from-[#FFF5F8] via-white to-[#EFFAF8] rounded-3xl p-5 border-2 border-white shadow-sm text-left space-y-3.5">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-[#FCE5EE] text-[#D64B77] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#233230]">
                  Still have a question?
                </p>
                <p className="text-xs text-[#66594F]">
                  Chat directly with our mom-led support team (10 AM – 8 PM IST)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-xs font-semibold transition shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5" />
                {BRAND.phone}
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#FCE5EE]/50 text-[#233230] border border-[#E7DDD1] text-xs font-semibold transition"
              >
                <Mail className="w-3.5 h-3.5 text-[#D64B77]" />
                Email Concierge
              </a>
            </div>
          </div>
        </div>

        {/* Right Interactive Colorful Accordion */}
        <div className="lg:col-span-7 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const iconMeta = FAQ_ICONS[idx % FAQ_ICONS.length];
            const IconComp = iconMeta.icon;

            return (
              <div
                key={item.q}
                className={`rounded-2xl sm:rounded-3xl bg-white border-2 transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? "border-[#7CC5BE] shadow-md"
                    : "border-white shadow-xs hover:border-[#DDD5FA]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center gap-3 text-left cursor-pointer"
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconMeta.bg}`}
                  >
                    <IconComp className="w-4 h-4" />
                  </span>
                  <span className="flex-1 font-bold text-xs sm:text-sm text-[#233230] leading-snug">
                    {item.q}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isOpen
                        ? "bg-[#2C8A83] text-white rotate-180"
                        : "bg-[#F4F1FC] text-[#655CC7]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pl-16 sm:pl-[68px] text-xs sm:text-sm text-[#5C534C] leading-relaxed animate-fade-up">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
