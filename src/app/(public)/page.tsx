import Link from "next/link";
import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/public/product-card";
import { SectionHeading } from "@/components/public/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { getPage } from "@/lib/site";

export async function generateMetadata() {
  const p = await getPage("home");
  return { title: { absolute: p.seoTitle ?? "MAKPAR Limited Şirketi | Makina ve Makina Ekipmanları" }, description: p.seoDescription ?? undefined };
}

type HeroSide = { eyebrow: string; title: string; text: string; ctaLabel: string; ctaHref: string };

export default async function HomePage() {
  const { data: d } = await getPage("home");
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, orderBy: { order: "asc" }, take: 6 }),
    db.product.findMany({ where: { isPublished: true, isFeatured: true }, orderBy: { order: "asc" }, take: 6, include: { category: true } }),
  ]);
  const left: HeroSide | undefined = d.hero?.left;
  const right: HeroSide | undefined = d.hero?.right;

  return (
    <>
      {/* Split hero */}
      <section className="group/hero flex min-h-[34rem] flex-col md:flex-row">
        {left && (
          <div className="pl bg-grid relative flex flex-col md:min-w-0 md:grow md:basis-0 md:transition-[flex-grow] md:duration-700 md:ease-in-out md:hover:grow-[1.3] md:group-has-[.pr:hover]/hero:grow-[0.77] motion-reduce:transition-none justify-end border-b p-6 sm:p-10 md:border-b-0 md:border-r lg:p-14">
            <p className="eyebrow mb-5 flex items-center gap-2"><span className="inline-block h-px w-6 bg-primary" />{left.eyebrow}</p>
            <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">{left.title}</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">{left.text}</p>
            <div className="mt-8"><Link href={left.ctaHref} className={buttonVariants({size: "lg"})}>{left.ctaLabel} <ArrowRight /></Link></div>
          </div>
        )}
        {right && (
          <div className="pr relative flex flex-col md:min-w-0 md:grow md:basis-0 md:transition-[flex-grow] md:duration-700 md:ease-in-out md:hover:grow-[1.3] md:group-has-[.pl:hover]/hero:grow-[0.77] motion-reduce:transition-none justify-end bg-[#16181b] p-6 text-white sm:p-10 lg:p-14">
            <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:32px_32px]" />
            <p className="relative mb-5 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-white/60"><span className="inline-block h-px w-6 bg-primary" />{right.eyebrow}</p>
            <h2 className="relative font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">{right.title}</h2>
            <p className="relative mt-5 max-w-lg text-base leading-relaxed text-white/70">{right.text}</p>
            <div className="relative mt-8"><Link href={right.ctaHref} className={buttonVariants({size: "lg"})}>{right.ctaLabel} <ArrowRight /></Link></div>
          </div>
        )}
      </section>

      {/* Sloganlar */}
      {d.slogans?.length > 0 && (
        <section className="border-y bg-card">
          <ul className="mx-auto grid max-w-7xl divide-y sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0">
            {(d.slogans as string[]).map((s, i) => (
              <li key={i} className="flex gap-4 px-4 py-6 sm:px-6 md:first:pl-0 md:last:pr-0">
                <span className="font-mono text-sm text-primary">{String(i + 1).padStart(2, "0")}</span>
                <p className="font-display text-base font-medium leading-snug">{s}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Ürün grupları */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Ürün grupları" title={d.featured?.title ?? "Ürün grupları"} text={d.featured?.text} />
          <Link href="/urunler" className={buttonVariants({variant: "outline"})}>Tüm ürünler <ArrowRight /></Link>
        </div>
        <div className="mt-10 grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/urunler?kategori=${c.slug}`} className="group flex items-start justify-between gap-4 bg-card p-6 transition-colors hover:bg-[#16181b] hover:text-white">
              <div>
                <p className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-display text-xl font-semibold">{c.name}</h3>
                {c.description && <p className="mt-2 text-sm text-muted-foreground group-hover:text-white/60">{c.description}</p>}
              </div>
              <ArrowRight className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </section>

      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
          <SectionHeading eyebrow="Öne çıkanlar" title="Öne çıkan ürünler" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} eager={i < 3} href={`/urunler/${p.slug}`} name={p.name} summary={p.summary} image={p.images[0]} label={p.category.name} />
            ))}
          </div>
        </section>
      )}

      {/* Avantajlar */}
      {d.advantages?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
          <SectionHeading eyebrow="Neden MAKPAR" title="Güvence ve avantajlar" />
          <div className="mt-10 grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {(d.advantages as { title: string; text: string }[]).map((a, i) => (
              <div key={i} className="bg-card p-6">
                <ShieldCheck className="size-6 text-primary" />
                <h3 className="mt-4 font-display text-lg font-semibold">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Katalog + Teklif çağrıları */}
      <section className="mx-auto mt-20 grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2">
        {d.catalogCta && (
          <div className="border bg-card p-8 sm:p-10">
            <FileText className="size-7 text-primary" />
            <h2 className="mt-5 font-display text-2xl font-bold">{d.catalogCta.title}</h2>
            <p className="mt-3 text-muted-foreground">{d.catalogCta.text}</p>
            <Link href="/katalog" className={buttonVariants({variant: "outline", className: "mt-6"})}>{d.catalogCta.ctaLabel} <ArrowRight /></Link>
          </div>
        )}
        {d.quoteCta && (
          <div className="bg-primary p-8 text-primary-foreground sm:p-10">
            <h2 className="font-display text-2xl font-bold">{d.quoteCta.title}</h2>
            <p className="mt-3 text-primary-foreground/85">{d.quoteCta.text}</p>
            <Link href="/iletisim?konu=teklif" className={buttonVariants({className: "mt-6 bg-[#16181b] hover:bg-black"})}>{d.quoteCta.ctaLabel} <ArrowRight /></Link>
          </div>
        )}
      </section>
    </>
  );
}
