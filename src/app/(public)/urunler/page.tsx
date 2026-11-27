import Link from "next/link";
import { ProductCard } from "@/components/public/product-card";
import { PageHero } from "@/components/public/section-heading";
import { db } from "@/lib/db";

export const metadata = { title: "Ürünlerimiz", description: "Makina, yedek parça ve özel üretim ekipman ürün grupları." };

export default async function ProductsPage({ searchParams }: PageProps<"/urunler">) {
  const sp = await searchParams;
  const slug = typeof sp.kategori === "string" ? sp.kategori : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const categories = await db.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" } });
  const products = await db.product.findMany({
    where: {
      isPublished: true,
      category: { isActive: true, ...(slug ? { slug } : {}) },
      ...(q
        ? { OR: [
            { name: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ] }
        : {}),
    },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    include: { category: true },
  });

  const chip = (active: boolean) =>
    `border px-3 py-1.5 text-sm transition-colors ${active ? "border-[#16181b] bg-[#16181b] text-white" : "bg-card hover:border-primary"}`;

  return (
    <>
      <PageHero eyebrow="Ürünlerimiz" title="Ürün ve ekipman grupları" text={q ? `“${q}” için arama sonuçları` : undefined} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <Link href="/urunler" className={chip(!slug)}>Tümü</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/urunler?kategori=${c.slug}`} className={chip(slug === c.slug)}>{c.name}</Link>
          ))}
        </div>
        {products.length === 0 ? (
          <p className="mt-12 border bg-card p-10 text-center text-muted-foreground">Bu kriterlere uygun ürün bulunamadı.</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} eager={i < 3} href={`/urunler/${p.slug}`} name={p.name} summary={p.summary} image={p.images[0]} label={p.category.name} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
