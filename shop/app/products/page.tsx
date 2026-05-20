import { ProductGrid } from "@/components/product-grid";
import { listProducts } from "@/lib/data/products";

export default async function ProductsPage() {
  const products = await listProducts();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          Products · Бараа
        </p>
        <h1 className="mt-3 font-serif text-5xl text-zinc-950">
          Fashion catalog
        </h1>
        <p className="mt-4 text-lg leading-8 text-zinc-600">
          Бүх active бараа Neon DB-ээс уншигдана. Database тохируулаагүй үед seed
          demo бараанууд харагдана.
        </p>
      </div>
      <ProductGrid products={products} />
    </main>
  );
}
