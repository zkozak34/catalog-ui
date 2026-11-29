import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { SALE_STATUS_LABEL } from "@/lib/labels";
import { money } from "@/lib/sales";
import { getAdminSettings } from "@/lib/admin-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Fatura çıktısı" };

type Snap = { companyName?: string; contactName?: string | null; email?: string | null; phone?: string | null; taxOffice?: string | null; taxNumber?: string | null; address?: string | null; city?: string | null; district?: string | null; country?: string | null };

const fmtDate = (d: Date) => d.toLocaleDateString("tr-TR", { timeZone: "UTC" });
const qty = (v: { toString(): string }) => Number(v.toString()).toLocaleString("tr-TR", { maximumFractionDigits: 3 });

export default async function InvoicePage({ params }: PageProps<"/mak-admin/fatura/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [sale, seller] = await Promise.all([
    db.sale.findUnique({ where: { id }, include: { items: { orderBy: { order: "asc" } } } }),
    getAdminSettings(),
  ]);
  if (!sale) notFound();
  const c = sale.customerSnapshot as Snap;
  const cur = sale.currency;
  const place = [c.district, c.city].filter(Boolean).join(" / ");
  // KDV oranına göre dağılım
  const vatByRate = new Map<number, { base: number; vat: number }>();
  for (const i of sale.items) {
    const e = vatByRate.get(i.vatRate) ?? { base: 0, vat: 0 };
    e.base += Number(i.lineNet); e.vat += Number(i.lineVat);
    vatByRate.set(i.vatRate, e);
  }

  return (
    <div className="invoice-root min-h-screen bg-[#e9e6df] py-8 print:bg-white print:py-0">
      <style>{`
        @page { size: A4; margin: 12mm; }
        @media print {
          .no-print { display: none !important; }
          .invoice-sheet { box-shadow: none !important; margin: 0 !important; width: auto !important; min-height: 0 !important; padding: 0 !important; }
          body { background: #fff !important; }
        }
      `}</style>

      <div className="no-print mx-auto mb-4 flex w-[210mm] max-w-full items-center justify-between gap-3 px-4">
        <Link href="/mak-admin/satislar" className={buttonVariants({ variant: "outline" })}>← Satışlar</Link>
        <PrintButton />
      </div>

      <article className="invoice-sheet relative mx-auto min-h-[297mm] w-[210mm] max-w-full bg-white p-[12mm] text-[13px] leading-relaxed text-[#16181b] shadow-lg">
        {sale.status === "CANCELLED" && <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center text-[110px] font-bold uppercase tracking-widest text-red-600/10 [transform:rotate(-30deg)]">İptal</div>}

        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-[#16181b] pb-5">
          <div>
            <p className="font-display text-2xl font-bold">{seller?.companyName ?? "MAKPAR Limited Şirketi"}</p>
            <div className="mt-1 space-y-0.5 text-xs text-[#5b5e63]">
              {seller?.address && <p className="max-w-xs whitespace-pre-line">{seller.address}</p>}
              {(seller?.taxOffice || seller?.taxNumber) && <p>V.D.: {seller.taxOffice || "—"} · V.No: {seller.taxNumber || "—"}</p>}
              {seller?.phones?.[0] && <p>Tel: {seller.phones[0]}</p>}
              {seller?.email && <p>{seller.email}</p>}
            </div>
          </div>
          <div className="text-right">
            <p className="font-display text-3xl font-bold tracking-tight">FATURA</p>
            <dl className="mt-2 space-y-0.5 text-xs">
              <div className="flex justify-end gap-2"><dt className="text-[#5b5e63]">Belge no:</dt><dd className="tabular-nums font-semibold">{sale.number}</dd></div>
              <div className="flex justify-end gap-2"><dt className="text-[#5b5e63]">Tarih:</dt><dd>{fmtDate(sale.date)}</dd></div>
              {sale.dueDate && <div className="flex justify-end gap-2"><dt className="text-[#5b5e63]">Vade:</dt><dd>{fmtDate(sale.dueDate)}</dd></div>}
              <div className="flex justify-end gap-2"><dt className="text-[#5b5e63]">Durum:</dt><dd>{SALE_STATUS_LABEL[sale.status]}</dd></div>
            </dl>
          </div>
        </header>

        <section className="mt-5 border p-4">
          <p className="mb-1 tabular-nums text-[10px] uppercase tracking-[0.14em] text-[#5b5e63]">Sayın</p>
          <p className="text-base font-semibold">{c.companyName}</p>
          <div className="mt-1 space-y-0.5 text-xs text-[#16181b]">
            {c.contactName && <p>İlgili: {c.contactName}</p>}
            {c.address && <p className="whitespace-pre-line">{c.address}</p>}
            {(place || c.country) && <p>{[place, c.country].filter(Boolean).join(", ")}</p>}
            {(c.taxOffice || c.taxNumber) && <p>V.D.: {c.taxOffice || "—"} · V.No: {c.taxNumber || "—"}</p>}
            {(c.phone || c.email) && <p>{[c.phone, c.email].filter(Boolean).join(" · ")}</p>}
          </div>
        </section>

        <table className="mt-5 w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#16181b] text-left text-white">
              <th className="p-2 w-8">#</th><th className="p-2">Açıklama</th><th className="p-2 text-right">Adet</th><th className="p-2 text-right">Birim fiyat</th><th className="p-2 text-right">İskonto</th><th className="p-2 text-right">KDV</th><th className="p-2 text-right">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((i, n) => (
              <tr key={i.id} className="border-b align-top">
                <td className="p-2 tabular-nums text-[#5b5e63]">{n + 1}</td>
                <td className="p-2">{i.name}</td>
                <td className="p-2 text-right tabular-nums">{qty(i.quantity)}</td>
                <td className="p-2 text-right tabular-nums">{money(i.unitPrice, cur)}</td>
                <td className="p-2 text-right tabular-nums">{Number(i.discountPct) ? `%${Number(i.discountPct).toLocaleString("tr-TR")}` : "—"}</td>
                <td className="p-2 text-right tabular-nums">%{i.vatRate}</td>
                <td className="p-2 text-right tabular-nums">{money(i.lineNet, cur)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="mt-5 ml-auto w-72 text-xs">
          <dl className="space-y-1">
            <div className="flex justify-between"><dt className="text-[#5b5e63]">Ara toplam</dt><dd className="tabular-nums">{money(sale.subtotal, cur)}</dd></div>
            {Number(sale.discountTotal) > 0 && <div className="flex justify-between"><dt className="text-[#5b5e63]">İskonto</dt><dd className="tabular-nums">-{money(sale.discountTotal, cur)}</dd></div>}
            <div className="flex justify-between"><dt className="text-[#5b5e63]">KDV hariç toplam</dt><dd className="tabular-nums">{money(sale.netTotal, cur)}</dd></div>
            {[...vatByRate.entries()].sort((a, b) => a[0] - b[0]).map(([rate, v]) => (
              <div key={rate} className="flex justify-between"><dt className="text-[#5b5e63]">KDV %{rate}</dt><dd className="tabular-nums">{money(v.vat, cur)}</dd></div>
            ))}
            <div className="flex justify-between border-t-2 border-[#16181b] pt-2 text-sm"><dt className="font-bold">Genel toplam</dt><dd className="tabular-nums font-bold">{money(sale.total, cur)}</dd></div>
          </dl>
        </section>

        {sale.notes && (
          <section className="mt-6 border-t pt-3 text-xs">
            <p className="mb-1 tabular-nums text-[10px] uppercase tracking-[0.14em] text-[#5b5e63]">Not</p>
            <p className="whitespace-pre-line">{sale.notes}</p>
          </section>
        )}

        <footer className="mt-10 border-t pt-3 text-[10px] text-[#5b5e63]">
          Bu belge bilgilendirme amaçlı satış çıktısıdır; mali değeri olan e-Fatura / e-Arşiv faturasının yerine geçmez.
        </footer>
      </article>
    </div>
  );
}
