import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { CategoryForm } from "@/components/admin/category-form";
import { db } from "@/lib/db";

export default async function EditCategoryPage({ params }: PageProps<"/mak-admin/kategoriler/[id]">) {
  const { id } = await params;
  if (id === "yeni") {
    const count = await db.category.count();
    return (
      <>
        <AdminHeader title="Yeni kategori" />
        <CategoryForm id={null} initial={{ name: "", slug: "", description: "", imageUrl: null, order: count, isActive: true }} />
      </>
    );
  }
  const c = await db.category.findUnique({ where: { id } });
  if (!c) notFound();
  return (
    <>
      <AdminHeader title="Kategoriyi düzenle" text={c.name} />
      <CategoryForm id={c.id} initial={{ name: c.name, slug: c.slug, description: c.description ?? "", imageUrl: c.imageUrl, order: c.order, isActive: c.isActive }} />
    </>
  );
}
