import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Download } from "lucide-react";
import { ProductCard } from "@/components/public/product-card";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { formatBytes } from "@/lib/utils";

async function getProduct(slug: string) {
  return db.product.findFirst({
    where: { slug, isPublished: true },
    include: { category: true, catalogs: { where: { isActive: true }, orderBy: { order: "asc" } } },
  });
}

export async function generateMetadata({ params }: PageProps<"/urunler/[slug]">) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary ?? undefined,
    openGraph: { images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/urunler/[slug]">) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const specs = (Array.isArray(p.specs) ? p.specs : []) as { key: string; value: string }[];
  const related = await db.product.findMany({
    where: { isPublished: true, categoryId: p.categoryId, NOT: { id: p.id } },
    take: 3,
    orderBy: { order: "asc" },
    include: { category: true },
  });

  return (
    <>
      <div className="border-b bg-card">
        <nav aria-label="Konum" className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 py-3 font-mono text-xs text-muted-foreground sm:px-6">
          <Link href="/urunler" className="hover:text-primary">Ürünlerimiz</Link> /
          <Link href={`/urunler?kategori=${p.category.slug}`} className="hover:text-primary">{p.category.name}</Link> /
          <span className="text-foreground">{p.name}</span>
        </nav>
      </div>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="bg-grid relative aspect-[4/3] border bg-secondary">
            {p.images[0] && <Image src={p.images[0]} alt={p.name} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />}
          </div>
          {p.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {p.images.slice(1).map((src, i) => (
                <div key={src} className="relative aspect-square border bg-secondary">
                  <Image src={src} alt={`${p.name} görsel ${i + 2}`} fill sizes="12vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="eyebrow">{p.category.name}</p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">{p.name}</h1>
          {p.summary && <p className="mt-4 text-lg text-muted-foreground">{p.summary}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/iletisim?konu=teklif&urun=${p.slug}`} className={buttonVariants({size: "lg"})}>Teklif Al <ArrowRight /></Link>
          </div>

          {p.description && (
            <div className="mt-10">
              <h2 className="eyebrow mb-3">Açıklama</h2>
              <p className="whitespace-pre-line leading-relaxed">{p.description}</p>
            </div>
          )}

          {specs.length > 0 && (
            <div className="mt-10">
              <h2 className="eyebrow mb-3">Teknik özellikler</h2>
              <dl className="divide-y border bg-card">
                {specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-[10rem_1fr] gap-4 px-4 py-3 text-sm">
                    <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{s.key}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {p.catalogs.length > 0 && (
            <div className="mt-10">
              <h2 className="eyebrow mb-3">İlgili kataloglar</h2>
              <ul className="divide-y border bg-card">
                {p.catalogs.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                    <span>{c.title} <span className="text-muted-foreground">{formatBytes(c.fileSize)}</span></span>
                    <a href={c.fileUrl} download className="flex items-center gap-1 text-primary"><Download className="size-4" /> İndir</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
          <h2 className="font-display text-2xl font-bold">Benzer ürünler</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ProductCard key={r.id} href={`/urunler/${r.slug}`} name={r.name} summary={r.summary} image={r.images[0]} label={r.category.name} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
