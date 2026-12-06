import React from "react";
import type { Metadata } from "next";
import { AdminClient } from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "Owner Admin Dashboard",
  description:
    "Manage Aaroha products, confirm customer payments, update shipping status, and view owner alerts.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminClient />;
}
