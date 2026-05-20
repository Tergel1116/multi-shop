"use client";

import type { ProductDTO } from "@/lib/types";
import { ProductCard } from "./product-card";

export function ProductGrid({ products }: { products: ProductDTO[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
