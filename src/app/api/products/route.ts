import { NextRequest, NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/catalog";
import {
  addCustomProduct,
  deleteProductById,
  getAllProducts,
  updateProductOverride,
} from "@/lib/productStore";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/authStore";
import { CategorySlug, Product } from "@/lib/types";

function isAdmin(req: NextRequest): boolean {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  return session?.role === "admin";
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category");
  const q = sp.get("q")?.trim().toLowerCase();
  const sort = sp.get("sort");
  const maxPrice = Number(sp.get("maxPrice") || 0);

  let results = await getAllProducts();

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

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  try {
    const body = (await req.json()) as Partial<Product> & {
      sizesText?: string;
    };
    if (!body.name?.trim() || !body.price || !body.category) {
      return NextResponse.json(
        { error: "Product name, category, and price are required." },
        { status: 400 }
      );
    }

    const slugBase = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `aar-c-${Date.now().toString(36)}`;
    const sizes = body.sizes?.length
      ? body.sizes
      : (body.sizesText || "0-6M, 6-12M, 1-2Y")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const newProduct: Product = {
      id,
      slug: `${slugBase}-${Date.now().toString().slice(-4)}`,
      sku: `AAR-${body.category.slice(0, 2).toUpperCase()}-${Date.now()
        .toString()
        .slice(-4)}`,
      name: body.name.trim(),
      subtitle: body.subtitle?.trim() || "Mom-Curated Organic Luxury",
      category: body.category as CategorySlug,
      price: Number(body.price),
      compareAtPrice: body.compareAtPrice
        ? Number(body.compareAtPrice)
        : undefined,
      badge: body.badge || "New",
      rating: 5.0,
      reviewCount: 1,
      image: body.image?.trim() || "/images/cat-clothing.jpg",
      gallery: [body.image?.trim() || "/images/cat-clothing.jpg"],
      colors: body.colors?.length
        ? body.colors
        : [{ name: "Signature Pastel", hex: "#E8EFE9" }],
      sizes,
      fabric: body.fabric?.trim() || "100% GOTS Organic Cotton",
      craftOrigin: "Curated by Aaroha Founder · India",
      care: ["Gentle cold wash", "Dry in shade"],
      description:
        body.description?.trim() ||
        "Lovingly crafted for gentle comfort and joyful everyday adventures.",
      highlights: [
        "Mom-tested for sensitive baby skin",
        "100% baby-safe & non-toxic materials",
        "Pan-India insured express shipping",
      ],
      inStock: true,
      codEligible: true,
      featured: true,
      newArrival: true,
    };

    await addCustomProduct(newProduct);
    return NextResponse.json({ ok: true, product: newProduct }, { status: 201 });
  } catch (err) {
    console.error("Add product error:", err);
    return NextResponse.json(
      { error: "Unable to add product" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { id, price, inStock } = (await req.json()) as {
    id?: string;
    price?: number;
    inStock?: boolean;
  };
  if (!id) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }
  const updated = await updateProductOverride(id, { price, inStock });
  return NextResponse.json({ ok: true, product: updated });
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }
  await deleteProductById(id);
  return NextResponse.json({ ok: true });
}
