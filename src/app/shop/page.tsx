import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ShopClient } from "@/components/ShopClient";

export const metadata: Metadata = {
  title: "Shop Luxury Indian Kidswear Collections",
  description:
    "Browse handcrafted Indian kids couture across Girls, Boys, Baby & Infant, Festive Wedding Wear, Artisan Footwear, and Luxury Keepsake Gift Hampers.",
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-20 text-center text-sm text-[#6E6259]">
          Loading Aaroha collections...
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
