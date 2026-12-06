import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchModal } from "@/components/SearchModal";
import { MobileFloatingCartBar } from "@/components/MobileFloatingCartBar";
import { JsonLd } from "@/components/JsonLd";
import { BRAND } from "@/lib/catalog";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#2C8A83",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  manifest: "/manifest.json",
  title: {
    default: "AAROHA | Luxury Kids & Baby Clothing, Toys, Nursery & Gear India",
    template: "%s | AAROHA Luxury Kids & Baby Boutique",
  },
  description: BRAND.description,
  keywords: [
    "luxury baby brand India",
    "luxury kids clothes India",
    "organic cotton baby clothes",
    "Montessori wooden baby gym India",
    "luxury baby toys and plushies",
    "BPA free silicone baby feeding set",
    "compact luxury baby stroller India",
    "organic baby skincare India",
    "luxury newborn gift hamper",
    "Aaroha kids",
  ],
  authors: [{ name: "Aaroha Luxury Retail Pvt. Ltd." }],
  creator: "Aaroha",
  publisher: "Aaroha",
  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BRAND.url,
    siteName: BRAND.fullName,
    title: "AAROHA — Little Things, Big Joys | Luxury Kids & Baby Boutique India",
    description: BRAND.description,
    images: [
      {
        url: "/images/hero-luxury-baby.jpg",
        width: 1200,
        height: 630,
        alt: "Aaroha Luxury Kids & Baby Boutique Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AAROHA — Luxury Kids & Baby Boutique India",
    description: BRAND.description,
    images: ["/images/hero-luxury-baby.jpg"],
  },
  other: {
    "geo.region": "IN-MH",
    "geo.placename": "Mumbai, Maharashtra, India",
    "geo.position": "19.0596;72.8295",
    ICBM: "19.0596, 72.8295",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: BRAND.fullName,
  alternateName: BRAND.name,
  url: BRAND.url,
  logo: `${BRAND.url}/images/hero-luxury-baby.jpg`,
  description: BRAND.description,
  telephone: BRAND.phone,
  email: BRAND.email,
  priceRange: "₹₹₹",
  currenciesAccepted: "INR",
  paymentAccepted:
    "Razorpay, UPI, Credit Card, Debit Card, Bank Transfer, Cash on Delivery",
  address: {
    "@type": "PostalAddress",
    streetAddress: "18, Khan Market Studio & Bandra West",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400050",
    addressCountry: "IN",
  },
  areaServed: {
    "@type": "Country",
    name: "India",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: BRAND.fullName,
  url: BRAND.url,
  potentialAction: {
    "@type": "SearchAction",
    target: `${BRAND.url}/shop?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${cormorant.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFDF9] text-[#2B2623]">
        <JsonLd data={[organizationJsonLd, websiteJsonLd]} />
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <Suspense fallback={null}>
            <MobileFloatingCartBar />
          </Suspense>
        </StoreProvider>
      </body>
    </html>
  );
}
