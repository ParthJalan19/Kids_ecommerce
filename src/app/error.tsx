"use client";

import React from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-3xl border border-[#EFE4D6] p-10 space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#233230]">
          Something went wrong
        </h1>
        <p className="text-sm text-[#66594F]">
          We hit a tiny snag loading this page. Please try again or return to
          the Aaroha homepage.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2C8A83] text-white text-sm font-semibold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full border border-[#E7DDD1] text-sm font-semibold"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
