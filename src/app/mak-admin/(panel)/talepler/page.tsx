import Link from "next/link";
import { AdminHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/labels";

export const metadata = { title: "Talepler" };

export default async function InquiriesPage({ searchParams }: PageProps<"/mak-admin/talepler">) {
  const sp = await searchParams;
  const durum = typeof sp.durum === "string" && sp.durum in INQUIRY_STATUS_LABEL ? (sp.durum as keyof typeof INQUIRY_STATUS_LABEL) : undefined;
  const rows = await db.inquiry.findMany({ where: durum ? { status: durum } : {}, orderBy: { createdAt: "desc" }, take: 200, include: { products: { select: { name: true } }, customer: { select: { companyName: true } } } });
  const chip = (active: boolean) => `border px-3 py-1.5 text-sm ${active ? "border-[#16181b] bg-[#16181b] text-white" : "bg-card hover:border-primary"}`;
  return (
    <>
      <AdminHeader title="Teklif ve İletişim Talepleri" text="Formlardan gelen kayıtlar" />
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/mak-admin/talepler" className={chip(!durum)}>Tümü</Link>
        {(Object.keys(INQUIRY_STATUS_LABEL) as (keyof typeof INQUIRY_STATUS_LABEL)[]).map((s) => (
          <Link key={s} href={`/mak-admin/talepler?durum=${s}`} className={chip(durum === s)}>{INQUIRY_STATUS_LABEL[s]}</Link>
        ))}
      </div>
      <div className="overflow-x-auto border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary text-left"><tr><th className="p-3">Gönderen</th><th className="p-3">Tür</th><th className="p-3">Ürünler</th><th className="p-3">Tarih</th><th className="p-3">Durum</th></tr></thead>
          <tbody className="divide-y">
            {rows.map((i) => (
              <tr key={i.id} className="hover:bg-secondary">
                <td className="p-3"><Link href={`/mak-admin/talepler/${i.id}`} className={`block ${i.status === "NEW" ? "font-semibold" : ""}`}>{i.name}<span className="block text-xs font-normal text-muted-foreground">{i.email || i.phone}</span>{i.customer && <span className="mt-0.5 inline-block border px-1 text-[11px] font-normal text-primary">Müşteri: {i.customer.companyName}</span>}</Link></td>
                <td className="p-3">{INQUIRY_TYPE_LABEL[i.type]}</td>
                <td className="p-3">{i.products.length ? i.products.map((p) => p.name).join(", ") : "—"}</td>
                <td className="p-3 font-mono text-xs whitespace-nowrap">{i.createdAt.toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })}</td>
                <td className="p-3"><span className={i.status === "NEW" ? "bg-primary px-1.5 py-0.5 text-xs text-white" : "border px-1.5 py-0.5 text-xs"}>{INQUIRY_STATUS_LABEL[i.status]}</span></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Talep yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
