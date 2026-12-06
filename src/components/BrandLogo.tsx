import React from "react";

interface BrandLogoProps {
  variant?: "default" | "light" | "compact";
  className?: string;
}

export function BrandLogo({ variant = "default", className = "" }: BrandLogoProps) {
  const inkColor = variant === "light" ? "#FBF8F3" : "#241D18";
  const accentColor = variant === "light" ? "#E2BE78" : "#C49A52";
  const sageColor = variant === "light" ? "#D5E2D8" : "#2E473B";

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-3 select-none shrink-0 ${className}`}>
      {/* Bespoke Aaroha Lotus-Crown Crest SVG */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`shrink-0 ${
          variant === "compact"
            ? "w-8 h-8"
            : "w-9 h-9 sm:w-11 sm:h-11"
        }`}
      >
        <circle
          cx="24"
          cy="24"
          r="22"
          stroke={accentColor}
          strokeWidth="1.25"
          strokeDasharray="2 2"
          opacity="0.7"
        />
        <circle
          cx="24"
          cy="24"
          r="19"
          stroke={sageColor}
          strokeWidth="1"
          opacity="0.3"
        />
        <path
          d="M24 11C21.2 16 19.8 20.5 24 27C28.2 20.5 26.8 16 24 11Z"
          fill={accentColor}
        />
        <path
          d="M14 16.5C14.8 22 17.5 25.8 23.2 27.5C20.8 22.2 18.2 18.5 14 16.5Z"
          fill={sageColor}
          opacity="0.88"
        />
        <path
          d="M34 16.5C33.2 22 30.5 25.8 24.8 27.5C27.2 22.2 29.8 18.5 34 16.5Z"
          fill={sageColor}
          opacity="0.88"
        />
        <path
          d="M14.5 31.5C18.5 29.5 29.5 29.5 33.5 31.5"
          stroke={accentColor}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="24" cy="8.5" r="1.6" fill={accentColor} />
        <circle cx="16.5" cy="34.5" r="1.1" fill={sageColor} opacity="0.6" />
        <circle cx="24" cy="35.5" r="1.4" fill={accentColor} />
        <circle cx="31.5" cy="34.5" r="1.1" fill={sageColor} opacity="0.6" />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className="font-display text-xl sm:text-[26px] font-semibold tracking-[0.16em] sm:tracking-[0.2em]"
          style={{ color: inkColor }}
        >
          AAROHA
        </span>
        {variant !== "compact" && (
          <span
            className="text-[8px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.24em] mt-0.5 sm:mt-1 font-medium"
            style={{ color: accentColor }}
          >
            Kids &amp; Baby Boutique
          </span>
        )}
      </div>
    </div>
  );
}
