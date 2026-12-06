"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  CheckCircle2,
  MessageCircle,
  Package,
  Printer,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { OrderRecord } from "@/lib/types";
import { BRAND, formatINR } from "@/lib/catalog";
import { useStore } from "@/context/StoreContext";
import { BrandLogo } from "./BrandLogo";
import { BackButton } from "./BackButton";

const TIMELINE_STEPS = [
  "Order Placed",
  "Handcrafted QC",
  "Packed in Keepsake Box",
  "Shipped",
  "Delivered",
];

const PAYMENT_LABELS: Record<string, string> = {
  razorpay: "Razorpay Checkout",
  upi: "UPI Instant Pay",
  card: "Credit / Debit Card",
  bank_transfer: "Bank Transfer (NEFT / IMPS)",
  cod: "Cash on Delivery (COD)",
};

export function OrderDetailClient({
  orderId,
  initialOrder,
}: {
  orderId: string;
  initialOrder: OrderRecord | null;
}) {
  const { orders } = useStore();
  const [order, setOrder] = useState<OrderRecord | null>(initialOrder);

  useEffect(() => {
    if (order) return;
    const localMatch = orders.find(
      (o) => o.id.toUpperCase() === orderId.toUpperCase()
    );
    if (localMatch) {
      setOrder(localMatch);
      return;
    }
    fetch(`/api/orders?id=${encodeURIComponent(orderId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.order) setOrder(data.order);
      })
      .catch(() => {});
  }, [order, orders, orderId]);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#E9DFD1] p-10 space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#241D18]">
            Order {orderId} Not Found
          </h1>
          <p className="text-sm text-[#6E6259]">
            Please check your Order ID or view your recent orders below.
          </p>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 bg-[#2E473B] text-white px-6 py-3 rounded-full text-sm font-semibold"
          >
            Go to Order Tracking
          </Link>
        </div>
      </div>
    );
  }

  const activeStepIdx = Math.max(0, TIMELINE_STEPS.indexOf(order.status));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      <div className="no-print">
        <BackButton fallbackHref="/orders" label="Back to Orders" />
      </div>

      {/* Confirmation Banner */}
      <div className="bg-gradient-to-r from-[#23716B] to-[#2C8A83] text-white rounded-3xl p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6 no-print">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#E2BE78] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Order Confirmed · Thank You!
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Order #{order.id}
          </h1>
          <p className="text-sm text-[#DCE5DF]">
            Estimated Pan-India Air Delivery:{" "}
            <strong className="text-white">{order.estimatedDelivery}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={`https://wa.me/${
              process.env.NEXT_PUBLIC_OWNER_WHATSAPP || "919829044112"
            }?text=${encodeURIComponent(
              `Hi Aaroha! I just placed Order #${order.id} for ${formatINR(
                order.total
              )} via ${
                PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod
              } (Ref: ${order.paymentReference}).`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1FB858] text-white px-5 py-3 rounded-full text-xs font-semibold transition shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Owner Alert
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 bg-[#FFE28A] hover:bg-[#F5D36B] text-[#233230] px-5 py-3 rounded-full text-xs font-semibold transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save GST Invoice
          </button>
        </div>
      </div>

      {/* Automatic Owner Alert Confirmation Pill */}
      <div className="bg-[#EFFAF8] border border-[#C7EAE6] rounded-2xl px-4 py-3 flex items-center gap-3 text-xs text-[#1F6E6A] no-print">
        <BellRing className="w-4 h-4 text-[#2C8A83] shrink-0" />
        <span>
          <strong>Owner Notified Automatically:</strong> An instant payment &amp;
          order alert for <strong>#{order.id}</strong> has been logged for the
          Aaroha team.
        </span>
      </div>

      {/* Fulfillment Timeline */}
      <div className="bg-white rounded-3xl border border-[#E9DFD1] p-6 sm:p-7 no-print">
        <h2 className="font-display text-2xl font-semibold text-[#241D18] mb-5 flex items-center gap-2">
          <Truck className="w-5 h-5 text-[#C49A52]" />
          Live Atelier Fulfillment Status
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {TIMELINE_STEPS.map((step, idx) => {
            const done = idx <= activeStepIdx;
            return (
              <div
                key={step}
                className={`p-3.5 rounded-2xl border text-center ${
                  done
                    ? "bg-[#E8EFE9]/70 border-[#2E473B] text-[#2E473B]"
                    : "bg-[#FBF8F3] border-[#E9DFD1] text-[#6E6259]"
                }`}
              >
                <div
                  className={`w-6 h-6 mx-auto mb-2 rounded-full text-xs font-bold flex items-center justify-center ${
                    done
                      ? "bg-[#2E473B] text-white"
                      : "bg-[#E9DFD1] text-[#6E6259]"
                  }`}
                >
                  {idx + 1}
                </div>
                <p className="text-xs font-semibold">{step}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable GST Tax Invoice */}
      <section className="bg-white rounded-3xl border border-[#E9DFD1] p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E9DFD1]">
          <div>
            <BrandLogo />
            <p className="text-xs text-[#6E6259] mt-2">{BRAND.address}</p>
            <p className="text-xs text-[#6E6259]">
              GSTIN: <strong>{BRAND.gstin}</strong> · {BRAND.email}
            </p>
          </div>
          <div className="sm:text-right text-xs space-y-1">
            <p className="uppercase tracking-widest font-bold text-[#2E473B]">
              Tax Invoice
            </p>
            <p>
              Order ID: <strong>{order.id}</strong>
            </p>
            <p>
              Date:{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p>
              Payment:{" "}
              <strong>
                {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
              </strong>
            </p>
            <p className="text-[#6E6259]">Ref: {order.paymentReference}</p>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="bg-[#FBF8F3] rounded-2xl p-4 border border-[#E9DFD1]">
            <p className="uppercase tracking-wider font-bold text-[#9A722E] mb-1.5">
              Billed &amp; Shipped To
            </p>
            <p className="font-semibold text-sm text-[#241D18]">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-[#6E6259] mt-0.5">
              {order.shippingAddress.addressLine1}
              {order.shippingAddress.landmark
                ? `, ${order.shippingAddress.landmark}`
                : ""}
            </p>
            <p className="text-[#6E6259]">
              {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-[#6E6259] mt-1">
              Phone: +91 {order.shippingAddress.phone} ·{" "}
              {order.shippingAddress.email}
            </p>
          </div>

          <div className="bg-[#FBF8F3] rounded-2xl p-4 border border-[#E9DFD1] flex flex-col justify-between">
            <div>
              <p className="uppercase tracking-wider font-bold text-[#9A722E] mb-1.5">
                Payment Status
              </p>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EFE9] text-[#2E473B] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {order.paymentStatus === "paid"
                  ? "Paid & Verified"
                  : order.paymentStatus === "cod_confirmed"
                  ? "COD Confirmed (Pay at Doorstep)"
                  : "Bank Transfer Logged (Verifying UTR)"}
              </span>
            </div>
            {order.giftWrap && (
              <p className="mt-3 text-[#2E473B] font-medium flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C49A52]" />
                Includes Aaroha Keepsake Gift Box
                {order.giftNote ? ` — "${order.giftNote}"` : ""}
              </p>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E9DFD1] text-[#6E6259] text-xs uppercase">
                <th className="py-3">Item</th>
                <th className="py-3">Size / Color</th>
                <th className="py-3 text-center">Qty</th>
                <th className="py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EDE2]">
              {order.items.map((item) => (
                <tr key={`${item.productId}-${item.size}-${item.color}`}>
                  <td className="py-3.5 font-medium text-[#241D18]">
                    {item.name}
                  </td>
                  <td className="py-3.5 text-[#6E6259]">
                    {item.size} · {item.color}
                  </td>
                  <td className="py-3.5 text-center">{item.quantity}</td>
                  <td className="py-3.5 text-right font-semibold">
                    {formatINR(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="ml-auto max-w-xs space-y-1.5 text-sm pt-4 border-t border-[#E9DFD1]">
          <div className="flex justify-between text-[#6E6259]">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#2E473B]">
              <span>Promo ({order.promoCode})</span>
              <span>-{formatINR(order.discount)}</span>
            </div>
          )}
          {order.giftWrapFee > 0 && (
            <div className="flex justify-between text-[#6E6259]">
              <span>Keepsake Gift Box</span>
              <span>{formatINR(order.giftWrapFee)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#6E6259]">
            <span>Shipping</span>
            <span>
              {order.shippingFee === 0 ? "FREE" : formatINR(order.shippingFee)}
            </span>
          </div>
          {order.codFee > 0 && (
            <div className="flex justify-between text-[#6E6259]">
              <span>COD Fee</span>
              <span>{formatINR(order.codFee)}</span>
            </div>
          )}
          <div className="flex justify-between text-xs text-[#6E6259]">
            <span>Included GST (12%)</span>
            <span>{formatINR(order.gstAmount)}</span>
          </div>
          <div className="flex justify-between font-bold text-base text-[#241D18] pt-2 border-t border-[#E9DFD1]">
            <span>Grand Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      </section>

      <div className="flex justify-center gap-4 no-print">
        <Link
          href="/shop"
          className="px-6 py-3 rounded-full bg-[#2E473B] text-white text-sm font-semibold hover:bg-[#23382E] transition"
        >
          Continue Shopping
        </Link>
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#E9DFD1] bg-white text-sm font-semibold hover:border-[#2E473B] transition"
        >
          <Package className="w-4 h-4" /> All My Orders
        </Link>
      </div>
    </div>
  );
}
