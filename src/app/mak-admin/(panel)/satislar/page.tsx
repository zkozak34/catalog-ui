import Link from "next/link";
import { Search } from "lucide-react";
import { AdminHeader } from "@/components/admin/page-header";
import { DeleteButton } from "@/components/admin/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteSale } from "@/lib/actions/sales";
import { db } from "@/lib/db";
import { SALE_STATUS_LABEL } from "@/lib/labels";
import { money } from "@/lib/sales";

export const metadata = { title: "Satışlar" };

export default async function SalesPage({ searchParams }: PageProps<"/mak-admin/satislar">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const durum = typeof sp.durum === "string" && sp.durum in SALE_STATUS_LABEL ? (sp.durum as keyof typeof SALE_STATUS_LABEL) : undefined;
  const rows = await db.sale.findMany({
    where: {
      ...(durum ? { status: durum } : {}),
      ...(q ? { OR: [{ number: { contains: q, mode: "insensitive" } }, { customer: { companyName: { contains: q, mode: "insensitive" } } }] } : {}),
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 200,
    include: { customer: { select: { companyName: true } } },
  });

  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: q || undefined, durum, ...extra })) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : "";
  };
  const chip = (active: boolean) => `border px-3 py-1.5 text-sm ${active ? "border-[#16181b] bg-[#16181b] text-white" : "bg-card hover:border-primary"}`;
  const snapName = (s: unknown) => ((s as { companyName?: string } | null)?.companyName ?? "—");

  return (
    <>
      <AdminHeader title="Satışlar" text="Müşterilere yapılan satışlar ve fatura çıktıları" actionHref="/mak-admin/satislar/yeni" actionLabel="Yeni satış" />

      <form action="/mak-admin/satislar" className="mb-4 flex max-w-md items-center gap-2">
        {durum && <input type="hidden" name="durum" value={durum} />}
        <Input name="q" defaultValue={q} placeholder="Satış no veya müşteri ara…" aria-label="Satış ara" className="h-10" />
        <Button type="submit" variant="outline" size="icon" aria-label="Ara"><Search /></Button>
      </form>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={`/mak-admin/satislar${qs({ durum: undefined })}`} className={chip(!durum)}>Tümü</Link>
        {(Object.keys(SALE_STATUS_LABEL) as (keyof typeof SALE_STATUS_LABEL)[]).map((s) => (
          <Link key={s} href={`/mak-admin/satislar${qs({ durum: s })}`} className={chip(durum === s)}>{SALE_STATUS_LABEL[s]}</Link>
        ))}
      </div>

      <div className="overflow-x-auto border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary text-left"><tr><th className="p-3">Satış no</th><th className="p-3">Tarih</th><th className="p-3">Müşteri</th><th className="p-3 text-right">Toplam</th><th className="p-3">Durum</th><th className="p-3" /></tr></thead>
          <tbody className="divide-y">
            {rows.map((s) => (
              <tr key={s.id} className="hover:bg-secondary">
                <td className="p-3 font-mono text-xs"><Link href={`/mak-admin/satislar/${s.id}`} className="font-medium">{s.number}</Link></td>
                <td className="p-3 whitespace-nowrap">{s.date.toLocaleDateString("tr-TR", { timeZone: "UTC" })}</td>
                <td className="p-3">{s.customer?.companyName ?? snapName(s.customerSnapshot)}</td>
                <td className="p-3 text-right tabular-nums">{money(s.total, s.currency)}</td>
                <td className="p-3"><span className={s.status === "PAID" ? "bg-primary px-1.5 py-0.5 text-xs text-white" : s.status === "CANCELLED" ? "border px-1.5 py-0.5 text-xs text-muted-foreground line-through" : "border px-1.5 py-0.5 text-xs"}>{SALE_STATUS_LABEL[s.status]}</span></td>
                <td className="p-3"><div className="flex justify-end gap-2">
                  <Link href={`/mak-admin/fatura/${s.id}`} target="_blank" className={buttonVariants({ variant: "outline" })}>Fatura</Link>
                  <Link href={`/mak-admin/satislar/${s.id}`} className={buttonVariants({ variant: "outline" })}>Düzenle</Link>
                  <DeleteButton action={deleteSale.bind(null, s.id)} message={`${s.number} numaralı satış silinsin mi?`} />
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{q || durum ? "Aramanıza uyan satış yok." : "Henüz satış yok."}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
