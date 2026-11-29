import Link from "next/link";
import { Download, Search } from "lucide-react";
import { AdminHeader } from "@/components/admin/page-header";
import { DeleteButton } from "@/components/admin/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteCustomer } from "@/lib/actions/customers";
import { customerWhere, parseStatus } from "@/lib/customers";
import { db } from "@/lib/db";
import { CUSTOMER_STATUS_LABEL } from "@/lib/labels";

export const metadata = { title: "Müşteriler" };

export default async function CustomersPage({ searchParams }: PageProps<"/mak-admin/musteriler">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const durum = parseStatus(sp.durum);
  const rows = await db.customer.findMany({
    where: customerWhere(q, durum),
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { inquiries: true } } },
  });

  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const all = { q: q || undefined, durum, ...extra };
    for (const [k, v] of Object.entries(all)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : "";
  };
  const chip = (active: boolean) => `border px-3 py-1.5 text-sm ${active ? "border-[#16181b] bg-[#16181b] text-white" : "bg-card hover:border-primary"}`;

  return (
    <>
      <AdminHeader title="Müşteriler" text="Müşteri ve potansiyel müşteri kayıtları" actionHref="/mak-admin/musteriler/yeni" actionLabel="Yeni müşteri" />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <form action="/mak-admin/musteriler" className="flex flex-1 items-center gap-2 sm:max-w-md">
          {durum && <input type="hidden" name="durum" value={durum} />}
          <Input name="q" defaultValue={q} placeholder="Firma, yetkili, e-posta, telefon, vergi no…" aria-label="Müşteri ara" className="h-10" />
          <Button type="submit" variant="outline" size="icon" aria-label="Ara"><Search /></Button>
        </form>
        <a href={`/mak-admin/musteriler/export${qs({})}`} className={buttonVariants({ variant: "outline" })}><Download /> CSV indir</a>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={`/mak-admin/musteriler${qs({ durum: undefined })}`} className={chip(!durum)}>Tümü</Link>
        {(Object.keys(CUSTOMER_STATUS_LABEL) as (keyof typeof CUSTOMER_STATUS_LABEL)[]).map((s) => (
          <Link key={s} href={`/mak-admin/musteriler${qs({ durum: s })}`} className={chip(durum === s)}>{CUSTOMER_STATUS_LABEL[s]}</Link>
        ))}
      </div>

      <div className="overflow-x-auto border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary text-left"><tr><th className="p-3">Firma</th><th className="p-3">İletişim</th><th className="p-3">Şehir</th><th className="p-3">Durum</th><th className="p-3">Talep</th><th className="p-3" /></tr></thead>
          <tbody className="divide-y">
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-secondary">
                <td className="p-3"><Link href={`/mak-admin/musteriler/${c.id}`} className="block font-medium">{c.companyName}{c.contactName && <span className="block text-xs font-normal text-muted-foreground">{c.contactName}</span>}</Link></td>
                <td className="p-3 text-xs">{c.email && <span className="block">{c.email}</span>}{c.phone && <span className="block text-muted-foreground">{c.phone}</span>}{!c.email && !c.phone && "—"}</td>
                <td className="p-3">{c.city || "—"}</td>
                <td className="p-3"><span className={c.status === "ACTIVE" ? "bg-primary px-1.5 py-0.5 text-xs text-white" : "border px-1.5 py-0.5 text-xs"}>{CUSTOMER_STATUS_LABEL[c.status]}</span></td>
                <td className="p-3 font-mono text-xs">{c._count.inquiries}</td>
                <td className="p-3"><div className="flex justify-end gap-2">
                  <Link href={`/mak-admin/musteriler/${c.id}`} className={buttonVariants({ variant: "outline" })}>Düzenle</Link>
                  <DeleteButton action={deleteCustomer.bind(null, c.id)} message={`“${c.companyName}” müşterisi silinsin mi? Bağlı talepler silinmez.`} />
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{q || durum ? "Aramanıza uyan müşteri yok." : "Henüz müşteri yok."}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
