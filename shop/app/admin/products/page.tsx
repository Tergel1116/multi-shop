import { archiveProductAction } from "@/app/actions/products";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth/session";
import { listProducts } from "@/lib/data/products";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await listProducts({ includeDrafts: true });

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Admin</p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">Products</h1>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          {products.map((product) => (
            <details key={product.id} className="rounded-[8px] border border-black/10 bg-white p-4">
              <summary className="cursor-pointer font-semibold">
                {product.nameEn} · {formatMoney(product.price)} · {product.status}
              </summary>
              <div className="mt-4">
                <ProductForm product={product} />
                <form action={archiveProductAction} className="mt-3">
                  <input type="hidden" name="id" value={product.id} />
                  <button type="submit" className="rounded-full border border-rose-200 px-4 py-2 text-sm font-bold text-rose-700">
                    Archive
                  </button>
                </form>
              </div>
            </details>
          ))}
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold">Create product</h2>
          <ProductForm />
        </div>
      </div>
    </main>
  );
}
