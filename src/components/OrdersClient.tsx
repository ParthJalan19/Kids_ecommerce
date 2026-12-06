"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Package, Search } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/catalog";
import { OrderRecord } from "@/lib/types";
import { BackButton } from "./BackButton";

export function OrdersClient() {
  const router = useRouter();
  const { orders: localOrders } = useStore();
  const [serverOrders, setServerOrders] = useState<OrderRecord[]>([]);
  const [lookupId, setLookupId] = useState("");

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.orders)) setServerOrders(data.orders);
      })
      .catch(() => {});
  }, []);

  const mergedOrders = React.useMemo(() => {
    const map = new Map<string, OrderRecord>();
    [...localOrders, ...serverOrders].forEach((o) => map.set(o.id, o));
    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [localOrders, serverOrders]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    router.push(`/order/${lookupId.trim().toUpperCase()}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div>
        <BackButton fallbackHref="/" label="Back to Home" />
      </div>

      {/* Colorful Lookup Hero */}
      <div className="bg-gradient-to-r from-[#E3F5F2] via-[#FFF6EC] to-[#FCEBF1] border border-[#E5EDE9] rounded-3xl p-7 sm:p-10 text-center space-y-4">
        <p className="text-xs uppercase tracking-[0.25em] text-[#9A722E] font-semibold">
          Pan-India Live Tracking
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#241D18]">
          Track Your Aaroha Order
        </h1>
        <p className="text-sm text-[#6E6259] max-w-lg mx-auto">
          Enter your Aaroha Order ID (e.g. AAR-2026-4821) to view real-time
          atelier status and download your GST invoice.
        </p>

        <form
          onSubmit={handleTrack}
          className="max-w-md mx-auto flex gap-2 pt-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6E6259] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Order ID (e.g. AAR-2026-1234)"
              className="w-full pl-10 pr-4 py-3 rounded-full bg-white border border-[#E9DFD1] text-sm focus:outline-none focus:border-[#2E473B]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-[#2E473B] text-white text-sm font-semibold hover:bg-[#23382E] transition cursor-pointer"
          >
            Track
          </button>
        </form>
      </div>

      {/* Recent Orders List */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#241D18]">
          Your Recent Orders ({mergedOrders.length})
        </h2>

        {mergedOrders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E9DFD1] p-10 text-center space-y-3">
            <Package className="w-10 h-10 text-[#C49A52] mx-auto" />
            <p className="font-semibold text-[#241D18]">No orders placed yet</p>
            <p className="text-sm text-[#6E6259]">
              Once you place an order, it will appear here with live tracking
              and a downloadable GST invoice.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#2E473B] text-white px-6 py-2.5 rounded-full text-xs font-semibold mt-2"
            >
              Start Shopping <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {mergedOrders.map((order) => (
              <Link
                key={order.id}
                href={`/order/${order.id}`}
                className="block bg-white rounded-2xl border border-[#E9DFD1] hover:border-[#C49A52] p-5 transition shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-base text-[#241D18]">
                        {order.id}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E8EFE9] text-[#2E473B] font-semibold">
                        {order.status}
                      </span>
                      <span className="text-[11px] uppercase px-2 py-0.5 rounded-full bg-[#F4EDE2] text-[#6E6259] font-semibold">
                        {order.paymentMethod.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E6259]">
                      {order.items.length} item(s) · Delivering to{" "}
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.state} · Est.{" "}
                      {order.estimatedDelivery}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-lg text-[#241D18]">
                      {formatINR(order.total)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E473B]">
                      View Invoice <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
