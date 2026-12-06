import { NextRequest, NextResponse } from "next/server";
import { readOrders } from "@/lib/orderStore";
import {
  readUsers,
  SESSION_COOKIE_NAME,
  toPublicUser,
  verifySessionToken,
} from "@/lib/authStore";
import { getAllProducts } from "@/lib/productStore";
import { readOwnerAlerts } from "@/lib/ownerAlert";
import { getMongoDb, isMongoConfigured } from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (session?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [orders, products, rawUsers, alerts, mongoDb] = await Promise.all([
    readOrders(),
    getAllProducts(),
    readUsers(),
    readOwnerAlerts(),
    getMongoDb(),
  ]);

  const users = rawUsers.map(toPublicUser);
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingPayments = orders.filter(
    (o) => o.paymentStatus !== "paid"
  ).length;

  return NextResponse.json({
    database: {
      mode: mongoDb ? "mongodb" : "local_fallback",
      configured: isMongoConfigured(),
      dbName: process.env.MONGODB_DB_NAME || "aaroha_kids",
    },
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
