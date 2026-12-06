import fs from "fs";
import path from "path";
import { OrderRecord } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export function readOrders(): OrderRecord[] {
  try {
    ensureStore();
    const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: OrderRecord): OrderRecord {
  const existing = readOrders();
  const next = [order, ...existing.filter((o) => o.id !== order.id)];
  try {
    ensureStore();
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(next, null, 2), "utf-8");
  } catch {
    // Fallback gracefully if filesystem is read-only in serverless environments
  }
  return order;
}

export function findOrderById(id: string): OrderRecord | undefined {
  return readOrders().find((o) => o.id.toUpperCase() === id.toUpperCase());
}
