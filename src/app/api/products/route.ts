import { NextRequest, NextResponse } from "next/server";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category");
  const q = sp.get("q")?.trim().toLowerCase();
  const sort = sp.get("sort");
  const maxPrice = Number(sp.get("maxPrice") || 0);

  let results = [...PRODUCTS];

  if (category && category !== "all") {
    results = results.filter((p) => p.category === category);
  }
  if (q) {
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }
  if (maxPrice > 0) {
    results = results.filter((p) => p.price <= maxPrice);
  }

  if (sort === "price-asc") results.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") results.sort((a, b) => b.price - a.price);
  if (sort === "rating") results.sort((a, b) => b.rating - a.rating);

  return NextResponse.json({
    count: results.length,
    categories: CATEGORIES,
    products: results,
  });
}
