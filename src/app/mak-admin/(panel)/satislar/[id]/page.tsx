import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { SaleForm, type SaleProduct } from "@/components/admin/sale-form";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";

// Fiyatlar yalnızca burada, yönetim sorgusunda açıkça seçilerek okunur (bkz. src/lib/db.ts)
async function loadProducts(): Promise<SaleProduct[]> {
  const rows = await db.product.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, priceExclVat: true, priceInclVat: true, vatRate: true, currency: true },
  });
  return rows.map((p) => {
    const excl = p.priceExclVat != null ? Number(p.priceExclVat) : p.priceInclVat != null ? Math.round((Number(p.priceInclVat) / (1 + p.vatRate / 100)) * 100) / 100 : null;
    return { id: p.id, name: p.name, unitPrice: excl, vatRate: p.vatRate, currency: p.currency };
  });
}

const toDate = (d: Date) => d.toISOString().slice(0, 10);

export default async function EditSalePage({ params }: PageProps<"/mak-admin/satislar/[id]">) {
  const { id } = await params;
  const [customers, products] = await Promise.all([
    db.customer.findMany({ orderBy: { companyName: "asc" }, select: { id: true, companyName: true } }),
    loadProducts(),
  ]);

  if (id === "yeni") {
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
    return (
      <>
        <AdminHeader title="Yeni satış" />
        <SaleForm
          id={null}
          customers={customers}
          products={products}
          initial={{ customerId: "", date: today, dueDate: "", status: "PENDING", currency: "TRY", notes: "", items: [{ productId: null, name: "", quantity: 1, unitPrice: 0, vatRate: 20, discountPct: 0 }] }}
        />
      </>
    );
  }

  const s = await db.sale.findUnique({ where: { id }, include: { items: { orderBy: { order: "asc" } } } });
  if (!s) notFound();
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Satışı düzenle</h1>
          <p className="mt-1 font-mono text-sm text-muted-foreground">{s.number}</p>
        </div>
        <Link href={`/mak-admin/fatura/${s.id}`} target="_blank" className={buttonVariants({})}>Fatura çıktısı</Link>
      </div>
      <SaleForm
        id={s.id}
        number={s.number}
        customers={customers}
        products={products}
        initial={{
          customerId: s.customerId ?? "",
          date: toDate(s.date),
          dueDate: s.dueDate ? toDate(s.dueDate) : "",
          status: s.status,
          currency: s.currency,
          notes: s.notes ?? "",
          items: s.items.map((i) => ({ productId: i.productId, name: i.name, quantity: Number(i.quantity), unitPrice: Number(i.unitPrice), vatRate: i.vatRate, discountPct: Number(i.discountPct) })),
        }}
      />
    </>
  );
}
