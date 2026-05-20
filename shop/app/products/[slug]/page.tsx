/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";

import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { getProductBySlug, listProducts } from "@/lib/data/products";

export async function generateStaticParams() {
  const products = await listProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
      <div className="overflow-hidden rounded-[8px] border border-black/10 bg-white">
        <img
          src={product.images[0] ?? "/assets/products/fashion-placeholder.svg"}
          alt={product.nameEn}
          className="aspect-[4/5] w-full object-cover"
        />
      </div>
      <ProductPurchasePanel product={product} />
    </main>
  );
}
