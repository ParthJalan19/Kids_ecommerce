import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND, PRODUCTS } from "@/lib/catalog";
import { getAllProducts } from "@/lib/productStore";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { JsonLd } from "@/components/JsonLd";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getAllProducts()).find((p) => p.slug === slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: `${product.name} — ${product.subtitle}`,
    description: `${product.description} Crafted from ${product.fabric}. Price: ₹${product.price}. Free Pan-India shipping & COD available.`,
    openGraph: {
      title: `${product.name} | AAROHA`,
      description: product.description,
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const allProducts = await getAllProducts();
  const product = allProducts.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const related = allProducts.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.featured)
  ).slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: `${BRAND.url}${product.image}`,
    description: product.description,
    sku: product.sku,
    material: product.fabric,
    brand: {
      "@type": "Brand",
      name: BRAND.name,
    },
    offers: {
      "@type": "Offer",
      url: `${BRAND.url}/product/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  return (
    <>
      <JsonLd data={productJsonLd} />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}
