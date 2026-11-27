import Image from "next/image";
import { Download, FileText } from "lucide-react";
import { CatalogViewer } from "@/components/public/catalog-viewer";
import { PageHero } from "@/components/public/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { getPage } from "@/lib/site";
import { formatBytes } from "@/lib/utils";

export async function generateMetadata() {
  const p = await getPage("catalog");
  return { title: p.seoTitle ?? "Katalog", description: p.seoDescription ?? p.data.intro };
}

export default async function CatalogPage() {
  const { data: d } = await getPage("catalog");
  const catalogs = await db.catalogPdf.findMany({ where: { isActive: true }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] });

  return (
    <>
      <PageHero eyebrow="Katalog" title="Katalog ve teknik dokümanlar" text={d.intro} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {catalogs.length === 0 ? (
          <p className="border bg-card p-10 text-center text-muted-foreground">{d.emptyText ?? "Henüz yayınlanmış katalog bulunmuyor."}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {catalogs.map((c) => (
              <article key={c.id} className="flex flex-col border bg-card">
                <div className="bg-grid relative grid aspect-[4/3] place-items-center border-b bg-secondary">
                  {c.coverUrl ? (
                    <Image src={c.coverUrl} alt={c.title} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" />
                  ) : (
                    <FileText className="size-12 text-muted-foreground/50" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-semibold">{c.title}</h2>
                  {c.description && <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>}
                  <p className="mt-3 font-mono text-xs text-muted-foreground">
                    PDF{c.fileSize ? ` · ${formatBytes(c.fileSize)}` : ""}{c.pageCount ? ` · ${c.pageCount} sayfa` : ""}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <CatalogViewer title={c.title} url={c.fileUrl} />
                    <a href={c.fileUrl} download className={buttonVariants({})}><Download /> İndir</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
