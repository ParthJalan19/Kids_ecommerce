import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Secure Checkout — Razorpay, UPI, Cards, Bank Transfer & COD",
  description:
    "Complete your Aaroha luxury Indian kidswear order with Razorpay, UPI, Credit/Debit Card, NEFT/IMPS Bank Transfer, or Cash on Delivery.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
