import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { InquiryCustomer } from "@/components/admin/inquiry-customer";
import { InquiryStatusSelect } from "@/components/admin/inquiry-status";
import { DeleteButton } from "@/components/admin/ui";
import { deleteInquiry } from "@/lib/actions/inquiries";
import { db } from "@/lib/db";
import { INQUIRY_TYPE_LABEL } from "@/lib/labels";

export default async function InquiryDetailPage({ params }: PageProps<"/mak-admin/talepler/[id]">) {
  const { id } = await params;
  let i = await db.inquiry.findUnique({ where: { id }, include: { products: { select: { name: true, slug: true } }, customer: { select: { id: true, companyName: true } } } });
  if (!i) notFound();
  // Açılan yeni talep otomatik "okundu" olur
  if (i.status === "NEW") i = { ...i, ...(await db.inquiry.update({ where: { id }, data: { status: "READ" }, select: { status: true } })) };

  const customers = await db.customer.findMany({ orderBy: { companyName: "asc" }, select: { id: true, companyName: true }, take: 500 });

  const rows: [string, React.ReactNode][] = [
    ["Tür", INQUIRY_TYPE_LABEL[i.type]],
    ["Ad Soyad", i.name],
    ["E-posta", i.email ? <a className="text-primary" href={`mailto:${i.email}`}>{i.email}</a> : "—"],
    ["Telefon", i.phone ? <a className="text-primary" href={`tel:${i.phone}`}>{i.phone}</a> : "—"],
    ["Firma", i.company || "—"],
    ["Ürünler", i.products.length ? <ul className="space-y-1">{i.products.map((p) => <li key={p.slug}><Link className="text-primary" href={`/urunler/${p.slug}`}>{p.name}</Link></li>)}</ul> : "—"],
    ["Tarih", i.createdAt.toLocaleString("tr-TR")],
  ];
  return (
    <>
      <AdminHeader title="Talep detayı" text={i.name} />
      <div className="max-w-3xl space-y-6">
        <dl className="divide-y border bg-card">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 px-4 py-3 text-sm"><dt className="eyebrow">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="border bg-card p-4"><p className="eyebrow mb-2">Mesaj</p><p className="whitespace-pre-wrap text-sm leading-relaxed">{i.message}</p></div>
        <div><p className="eyebrow mb-2">Müşteri</p><InquiryCustomer inquiryId={i.id} linked={i.customer} customers={customers} /></div>
        <div><p className="eyebrow mb-2">Durum</p><InquiryStatusSelect id={i.id} status={i.status} /></div>
        <DeleteButton action={deleteInquiry.bind(null, i.id)} redirectTo="/mak-admin/talepler" message="Bu talep kalıcı olarak silinsin mi?" />
      </div>
    </>
  );
}
