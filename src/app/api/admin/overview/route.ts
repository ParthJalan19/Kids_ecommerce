import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { readOrders } from "@/lib/orderStore";
import { readUsers, SESSION_COOKIE_NAME, toPublicUser, verifySessionToken } from "@/lib/authStore";
import { getAllProducts } from "@/lib/productStore";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (session?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const orders = readOrders();
  const products = getAllProducts();
  const users = readUsers().map(toPublicUser);

  let alerts: unknown[] = [];
  try {
    const alertsPath = path.join(process.cwd(), "data", "owner-alerts.json");
    if (fs.existsSync(alertsPath)) {
      alerts = JSON.parse(fs.readFileSync(alertsPath, "utf-8"));
    }
  } catch {
    alerts = [];
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingPayments = orders.filter(
    (o) => o.paymentStatus !== "paid"
  ).length;

  return NextResponse.json({
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      pendingPayments,
      totalProducts: products.length,
      totalCustomers: users.filter((u) => u.role === "customer").length,
    },
    orders,
    products,
    users,
    alerts,
  });
}
