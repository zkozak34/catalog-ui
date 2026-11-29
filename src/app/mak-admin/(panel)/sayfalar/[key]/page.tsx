import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { PageEditor } from "@/components/admin/page-editor";
import { PAGE_SCHEMAS } from "@/lib/page-schemas";
import { getAdminPage } from "@/lib/admin-data";

export default async function EditPage({ params }: PageProps<"/mak-admin/sayfalar/[key]">) {
  const { key } = await params;
  const schema = PAGE_SCHEMAS[key];
  if (!schema) notFound();
  const page = await getAdminPage(key);
  return (
    <>
      <AdminHeader title={`${schema.title} sayfası`} text={`Yayındaki adres: ${schema.path}`} />
      <PageEditor pageKey={key} fields={schema.fields} initial={page.data} seoTitle={page.seoTitle ?? ""} seoDescription={page.seoDescription ?? ""} />
    </>
  );
}
