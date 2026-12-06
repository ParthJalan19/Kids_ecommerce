import fs from "fs";
import path from "path";
import { getMongoDb } from "./mongodb";
import { OrderRecord } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function ensureLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

function readLocalOrders(): OrderRecord[] {
  try {
    ensureLocalStore();
    const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function readOrders(): Promise<OrderRecord[]> {
  const db = await getMongoDb();
  if (db) {
    const docs = await db
      .collection<OrderRecord>("orders")
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    return docs as unknown as OrderRecord[];
  }
  return readLocalOrders();
}

export async function saveOrder(order: OrderRecord): Promise<OrderRecord> {
  const db = await getMongoDb();
  if (db) {
    await db
      .collection<OrderRecord>("orders")
      .updateOne({ id: order.id }, { $set: { ...order } }, { upsert: true });
    return order;
  }

  const existing = readLocalOrders();
  const next = [order, ...existing.filter((o) => o.id !== order.id)];
  try {
    ensureLocalStore();
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(next, null, 2), "utf-8");
  } catch {
    // ignore read-only FS
  }
  return order;
}

export async function findOrderById(
  id: string
): Promise<OrderRecord | undefined> {
  const db = await getMongoDb();
  if (db) {
    const doc = await db.collection<OrderRecord>("orders").findOne(
      { id: { $regex: `^${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } },
      { projection: { _id: 0 } }
    );
    return (doc as unknown as OrderRecord) || undefined;
  }
  return readLocalOrders().find((o) => o.id.toUpperCase() === id.toUpperCase());
}
