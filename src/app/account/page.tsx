import React from "react";
import type { Metadata } from "next";
import { AccountClient } from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "My Account — Sign In & Register",
  description:
    "Sign in or create your personal Aaroha account for fast checkout, saved addresses, wishlist, and order tracking.",
};

export default function AccountPage() {
  return <AccountClient />;
}
