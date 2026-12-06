import React, { Suspense } from "react";
import { findOrderById } from "@/lib/orderStore";
import { OrderDetailClient } from "@/components/OrderDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function OrderContent({ params }: PageProps) {
  const { id } = await params;
  const order = (await findOrderById(id)) || null;
  return <OrderDetailClient orderId={id} initialOrder={order} />;
}

export default function OrderDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-6 py-20 text-center text-sm text-[#6E6259]">
          Loading your Aaroha order &amp; GST invoice...
        </div>
      }
    >
      <OrderContent params={params} />
    </Suspense>
  );
}
