import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { CustomerForm } from "@/components/admin/customer-form";
import { FormSection } from "@/components/admin/form-section";
import { db } from "@/lib/db";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/labels";

export default async function EditCustomerPage({ params }: PageProps<"/mak-admin/musteriler/[id]">) {
  const { id } = await params;
  if (id === "yeni") {
    return (
      <>
        <AdminHeader title="Yeni müşteri" />
        <CustomerForm id={null} initial={{ companyName: "", contactName: "", email: "", phone: "", taxOffice: "", taxNumber: "", address: "", city: "", district: "", country: "Türkiye", website: "", notes: "", status: "LEAD" }} />
      </>
    );
  }
  const c = await db.customer.findUnique({
    where: { id },
    include: { inquiries: { orderBy: { createdAt: "desc" }, select: { id: true, type: true, status: true, createdAt: true, message: true } } },
  });
  if (!c) notFound();
  return (
    <>
      <AdminHeader title="Müşteriyi düzenle" text={c.companyName} />
      <CustomerForm
        id={c.id}
        initial={{
          companyName: c.companyName, contactName: c.contactName ?? "", email: c.email ?? "", phone: c.phone ?? "",
          taxOffice: c.taxOffice ?? "", taxNumber: c.taxNumber ?? "", address: c.address ?? "", city: c.city ?? "",
          district: c.district ?? "", country: c.country, website: c.website ?? "", notes: c.notes ?? "", status: c.status,
        }}
      />
      <div className="mt-6 max-w-4xl">
        <FormSection no="05" title={`Bağlı talepler (${c.inquiries.length})`} bodyClassName="p-0">
{c.inquiries.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">Bu müşteriye bağlı talep yok. Talep detayından müşteriye bağlayabilirsiniz.</p>
        ) : (
          <ul className="divide-y">
            {c.inquiries.map((i) => (
              <li key={i.id}>
                <Link href={`/mak-admin/talepler/${i.id}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-secondary">
                  <span className="line-clamp-1 max-w-xl">{INQUIRY_TYPE_LABEL[i.type]} · {i.message}</span>
                  <span className="flex items-center gap-3 text-xs"><span className="border px-1.5 py-0.5">{INQUIRY_STATUS_LABEL[i.status]}</span><span className="font-mono text-muted-foreground">{i.createdAt.toLocaleDateString("tr-TR")}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        </FormSection>
      </div>
    </>
  );
}
