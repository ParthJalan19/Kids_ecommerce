import React from "react";
import type { Metadata } from "next";
import { OrdersClient } from "@/components/OrdersClient";

export const metadata: Metadata = {
  title: "Track Your Order & GST Invoices",
  description:
    "Track your Aaroha luxury Indian kidswear shipment across India and download GST tax invoices.",
};

export default function OrdersPage() {
  return <OrdersClient />;
}
