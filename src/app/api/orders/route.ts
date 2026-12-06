import { NextRequest, NextResponse } from "next/server";
import { BRAND, PROMO_CODES } from "@/lib/catalog";
import { findOrderById, readOrders, saveOrder } from "@/lib/orderStore";
import { sendOwnerOrderAlert } from "@/lib/ownerAlert";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/authStore";
import { CartItem, OrderRecord, PaymentMethod, ShippingAddress } from "@/lib/types";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  const email = req.nextUrl.searchParams.get("email")?.trim().toLowerCase();
  if (id) {
    const order = await findOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order });
  }
  let orders = await readOrders();
  if (email) {
    orders = orders.filter(
      (o) => o.shippingAddress.email?.toLowerCase() === email
    );
  }
  return NextResponse.json({ orders });
}

export async function PATCH(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (session?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id, paymentStatus, status } = (await req.json()) as {
    id?: string;
    paymentStatus?: OrderRecord["paymentStatus"];
    status?: OrderRecord["status"];
  };

  if (!id) {
    return NextResponse.json({ error: "Order ID required" }, { status: 400 });
  }

  const existing = await findOrderById(id);
  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const updated: OrderRecord = {
    ...existing,
    paymentStatus: paymentStatus ?? existing.paymentStatus,
    status: status ?? existing.status,
  };
  await saveOrder(updated);
  return NextResponse.json({ ok: true, order: updated });
}

interface CreateOrderBody {
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  promoCode?: string;
  giftWrap?: boolean;
  giftNote?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreateOrderBody;

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Cart cannot be empty" },
        { status: 400 }
      );
    }

    const addr = body.shippingAddress;
    if (
      !addr?.fullName ||
      !addr?.phone ||
      !addr?.addressLine1 ||
      !addr?.city ||
      !addr?.state ||
      !addr?.pincode
    ) {
      return NextResponse.json(
        { error: "Complete Indian shipping address is required" },
        { status: 400 }
      );
    }

    const subtotal = body.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let discount = 0;
    const normalizedPromo = body.promoCode?.trim().toUpperCase();
    if (normalizedPromo && PROMO_CODES[normalizedPromo]) {
      const rule = PROMO_CODES[normalizedPromo];
      if (subtotal >= rule.minOrder) {
        discount =
          rule.type === "percent"
            ? Math.round((subtotal * rule.value) / 100)
            : Math.min(rule.value, subtotal);
      }
    }

    const shippingFee = subtotal >= BRAND.freeShippingThreshold ? 0 : 199;
    const giftWrapFee = body.giftWrap ? BRAND.giftWrapFee : 0;
    const codFee =
      body.paymentMethod === "cod" && subtotal < BRAND.codFreeThreshold
        ? BRAND.codFee
        : 0;

    const total = Math.max(
      0,
      subtotal - discount + shippingFee + giftWrapFee + codFee
    );
    const gstAmount = Math.round((total * 12) / 112);

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderId = `AAR-${new Date().getFullYear()}-${randomDigits}`;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 4);
    const estimatedDelivery = deliveryDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const paymentStatus: OrderRecord["paymentStatus"] =
      body.paymentMethod === "cod"
        ? "cod_confirmed"
        : body.paymentMethod === "bank_transfer"
        ? "pending_verification"
        : "paid";

    const paymentReference =
      body.paymentReference ||
      `${body.paymentMethod.toUpperCase()}-${Date.now().toString().slice(-8)}`;

    const order: OrderRecord = {
      id: orderId,
      createdAt: new Date().toISOString(),
      items: body.items,
      shippingAddress: addr,
      paymentMethod: body.paymentMethod,
      paymentStatus,
      paymentReference,
      promoCode: normalizedPromo || undefined,
      giftWrap: Boolean(body.giftWrap),
      giftNote: body.giftNote || undefined,
      subtotal,
      discount,
      shippingFee,
      giftWrapFee,
      codFee,
      gstAmount,
      total,
      status: "Order Placed",
      estimatedDelivery,
    };

    await saveOrder(order);

    // Send instant owner alert (Server log + optional Webhook / Resend Email)
    const ownerAlert = await sendOwnerOrderAlert(order);

    return NextResponse.json(
      { ok: true, order, ownerAlertId: ownerAlert.id },
      { status: 201 }
    );
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Unable to create order" },
      { status: 500 }
    );
  }
}
