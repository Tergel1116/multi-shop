/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, Sparkles, Truck, WandSparkles } from "lucide-react";

import { AnimatedSection } from "@/components/animated-section";
import { ProductGrid } from "@/components/product-grid";
import { listProducts } from "@/lib/data/products";

const featureCards = [
  {
    title: "AI chatbot",
    body: "Бараа, хүргэлт, буцаалтын талаар store-only хариулна.",
    Icon: WandSparkles,
  },
  {
    title: "Realtime admin",
    body: "Захиалга, чат бүр admin дээр badge болон notification-оор ирнэ.",
    Icon: Sparkles,
  },
  {
    title: "Example payment",
    body: "QPay холбоход бэлэн abstraction бүхий test checkout.",
    Icon: Truck,
  },
];

export default async function Home() {
  const featured = await listProducts({ featuredOnly: true });

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.95),transparent_28%),linear-gradient(135deg,#f8f5ef_0%,#e5d4bd_45%,#111827_100%)]" />
        <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-zinc-700">
              <Sparkles className="h-4 w-4" />
              Luxe Atelier · Улаанбаатар
            </p>
            <h1 className="mt-6 font-serif text-5xl leading-[0.95] text-zinc-950 sm:text-7xl lg:text-8xl">
              Modern fashion, live support.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-700">
              Premium fashion онлайн дэлгүүр: сагс, example төлбөр, захиалгын
              түүх, AI туслах, admin live chat, realtime мэдэгдэлтэй.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-bold text-white transition hover:bg-zinc-800"
              >
                Бараа үзэх <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-full border border-black/10 bg-white/75 px-6 text-sm font-bold text-zinc-950 transition hover:bg-white"
              >
                Нэвтрэх
              </Link>
            </div>
          </div>
          <div className="relative min-h-[520px]">
            <div className="absolute left-0 top-10 h-80 w-56 overflow-hidden rounded-[8px] border border-white/40 bg-white/35 shadow-2xl backdrop-blur">
              <img src="/assets/hero/look-1.svg" alt="Fashion look" className="h-full w-full object-cover" />
            </div>
            <div className="absolute right-0 top-0 h-[460px] w-[68%] overflow-hidden rounded-[8px] border border-white/40 bg-white/30 shadow-2xl backdrop-blur">
              <img src="/assets/hero/generated-fashion-hero.png" alt="Fashion editorial" className="h-full w-full object-cover" />
            </div>
            <div className="absolute bottom-10 left-24 h-56 w-72 rounded-[8px] border border-black/10 bg-white/85 p-5 shadow-2xl backdrop-blur">
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Live commerce</p>
              <p className="mt-4 text-3xl font-semibold text-zinc-950">AI + Admin chat</p>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                Chatbot нь зөвхөн дэлгүүрийн мэдээллээр хариулж, шаардлагатай үед админтай холбодог.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AnimatedSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {featureCards.map(({ title, body, Icon }) => (
            <div key={title} className="rounded-[8px] border border-black/10 bg-white p-5">
              <Icon className="h-5 w-5 text-zinc-950" />
              <h2 className="mt-4 text-lg font-semibold text-zinc-950">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{body}</p>
            </div>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Featured</p>
            <h2 className="mt-3 font-serif text-4xl text-zinc-950">Шинэ collection</h2>
          </div>
          <Link href="/products" className="hidden text-sm font-bold text-zinc-950 sm:inline-flex">
            Бүгдийг харах
          </Link>
        </div>
        <ProductGrid products={featured} />
      </AnimatedSection>
    </main>
  );
}
