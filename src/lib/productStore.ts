import fs from "fs";
import path from "path";
import { PRODUCTS } from "./catalog";
import { getMongoDb } from "./mongodb";
import { Product } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const CUSTOM_PRODUCTS_FILE = path.join(DATA_DIR, "custom-products.json");
const OVERRIDES_FILE = path.join(DATA_DIR, "product-overrides.json");

interface ProductOverride {
  price?: number;
  compareAtPrice?: number;
  inStock?: boolean;
  deleted?: boolean;
}

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeJson(filePath: string, data: unknown) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // ignore read-only FS
  }
}

async function ensureProductsInMongo() {
  const db = await getMongoDb();
  if (!db) return null;
  const col = db.collection<Product>("products");
  const count = await col.countDocuments();
  if (count === 0) {
    await col.insertMany(PRODUCTS.map((p) => ({ ...p })));
  }
  return col;
}

export async function getAllProducts(): Promise<Product[]> {
  const col = await ensureProductsInMongo();
  if (col) {
    const docs = await col.find({}, { projection: { _id: 0 } }).toArray();
    return docs as unknown as Product[];
  }

  const custom = readJson<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  const overrides = readJson<Record<string, ProductOverride>>(OVERRIDES_FILE, {});

  return [...custom, ...PRODUCTS]
    .filter((p) => !overrides[p.id]?.deleted)
    .map((p) => {
      const ov = overrides[p.id];
      if (!ov) return p;
      return {
        ...p,
        price: ov.price ?? p.price,
        compareAtPrice: ov.compareAtPrice ?? p.compareAtPrice,
        inStock: ov.inStock ?? p.inStock,
      };
    });
}

export async function addCustomProduct(product: Product): Promise<Product> {
  const col = await ensureProductsInMongo();
  if (col) {
    await col.insertOne({ ...product });
    return product;
  }
  const custom = readJson<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  writeJson(CUSTOM_PRODUCTS_FILE, [product, ...custom]);
  return product;
}

export async function updateProductOverride(
  productId: string,
  patch: ProductOverride
): Promise<Product | null> {
  const col = await ensureProductsInMongo();
  if (col) {
    const updateFields: Record<string, unknown> = {};
    if (patch.price !== undefined) updateFields.price = patch.price;
    if (patch.compareAtPrice !== undefined)
      updateFields.compareAtPrice = patch.compareAtPrice;
    if (patch.inStock !== undefined) updateFields.inStock = patch.inStock;
    await col.updateOne({ id: productId }, { $set: updateFields });
    const doc = await col.findOne({ id: productId }, { projection: { _id: 0 } });
    return (doc as unknown as Product) || null;
  }

  const overrides = readJson<Record<string, ProductOverride>>(OVERRIDES_FILE, {});
  overrides[productId] = { ...(overrides[productId] || {}), ...patch };
  writeJson(OVERRIDES_FILE, overrides);
  const all = await getAllProducts();
  return all.find((p) => p.id === productId) || null;
}

export async function deleteProductById(productId: string): Promise<void> {
  const col = await ensureProductsInMongo();
  if (col) {
    await col.deleteOne({ id: productId });
    return;
  }

  const custom = readJson<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  const filtered = custom.filter((p) => p.id !== productId);
  if (filtered.length !== custom.length) {
    writeJson(CUSTOM_PRODUCTS_FILE, filtered);
    return;
  }
  await updateProductOverride(productId, { deleted: true });
}
