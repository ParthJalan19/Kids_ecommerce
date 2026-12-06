import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { BackButton } from "@/components/BackButton";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-3xl border border-[#EFE4D6] p-10 shadow-sm space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#FFF0EB] text-[#E86F54] flex items-center justify-center">
          <Sparkles className="w-8 h-8" />
        </div>
        <h1 className="font-display text-4xl font-semibold text-[#233230]">
          Oops! Page Not Found
        </h1>
        <p className="text-sm text-[#66594F] max-w-md mx-auto">
          The page or product you&apos;re looking for may have moved or sold
          out. Explore our latest organic baby clothes, wooden toys, and nursery
          essentials.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <BackButton fallbackHref="/" label="Go Back" className="px-5 py-2.5 text-sm" />
          <Link
            href="/shop"
            className="px-6 py-2.5 rounded-full bg-[#2C8A83] hover:bg-[#23716B] text-white text-sm font-semibold transition"
          >
            Explore Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
