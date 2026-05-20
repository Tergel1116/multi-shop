import { CheckoutForm } from "@/components/checkout-form";
import { requireUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser();

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
          Checkout · Төлбөр
        </p>
        <h1 className="mt-3 font-serif text-4xl text-zinc-950">Checkout</h1>
      </div>
      <CheckoutForm userEmail={user.email} />
    </main>
  );
}
