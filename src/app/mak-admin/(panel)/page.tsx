import Link from "next/link";
import { AdminHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/labels";

export default async function DashboardPage() {
  const [products, published, categories, catalogs, newInq, totalInq, latest] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { isPublished: true } }),
    db.category.count(),
    db.catalogPdf.count({ where: { isActive: true } }),
    db.inquiry.count({ where: { status: "NEW" } }),
    db.inquiry.count(),
    db.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  const stats = [
    { label: "Yeni talep", value: newInq, href: "/mak-admin/talepler?durum=NEW", accent: true },
    { label: "Toplam talep", value: totalInq, href: "/mak-admin/talepler" },
    { label: "Ürün (yayında)", value: `${published} / ${products}`, href: "/mak-admin/urunler" },
    { label: "Kategori", value: categories, href: "/mak-admin/kategoriler" },
    { label: "Aktif katalog", value: catalogs, href: "/mak-admin/kataloglar" },
  ];
  return (
    <>
      <AdminHeader title="Özet" text="Sitenin genel durumu" />
      <div className="grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="bg-card p-5 hover:bg-secondary">
            <p className="eyebrow">{s.label}</p>
            <p className={`mt-2 font-display text-3xl font-bold ${s.accent && newInq > 0 ? "text-primary" : ""}`}>{s.value}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-10 font-display text-lg font-semibold">Son talepler</h2>
      {latest.length === 0 ? (
        <p className="border bg-card p-6 text-sm text-muted-foreground">Henüz talep yok.</p>
      ) : (
        <ul className="divide-y border bg-card">
          {latest.map((i) => (
            <li key={i.id}>
              <Link href={`/mak-admin/talepler/${i.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm hover:bg-secondary">
                <span className="font-medium">{i.name} <span className="font-normal text-muted-foreground">· {INQUIRY_TYPE_LABEL[i.type]}</span></span>
                <span className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
                  {i.createdAt.toLocaleDateString("tr-TR")}
                  <span className={i.status === "NEW" ? "bg-primary px-1.5 py-0.5 text-white" : "border px-1.5 py-0.5"}>{INQUIRY_STATUS_LABEL[i.status]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
