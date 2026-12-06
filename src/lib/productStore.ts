import fs from "fs";
import path from "path";
import { PRODUCTS } from "./catalog";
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

export function getAllProducts(): Product[] {
  const custom = readJson<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  const overrides = readJson<Record<string, ProductOverride>>(OVERRIDES_FILE, {});

  const combined = [...custom, ...PRODUCTS];
  return combined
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

export function addCustomProduct(product: Product): Product {
  const custom = readJson<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  writeJson(CUSTOM_PRODUCTS_FILE, [product, ...custom]);
  return product;
}

export function updateProductOverride(
  productId: string,
  patch: ProductOverride
): Product | null {
  const overrides = readJson<Record<string, ProductOverride>>(OVERRIDES_FILE, {});
  overrides[productId] = { ...(overrides[productId] || {}), ...patch };
  writeJson(OVERRIDES_FILE, overrides);
  return getAllProducts().find((p) => p.id === productId) || null;
}

export function deleteProductById(productId: string) {
  const custom = readJson<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  const filtered = custom.filter((p) => p.id !== productId);
  if (filtered.length !== custom.length) {
    writeJson(CUSTOM_PRODUCTS_FILE, filtered);
    return;
  }
  updateProductOverride(productId, { deleted: true });
}
