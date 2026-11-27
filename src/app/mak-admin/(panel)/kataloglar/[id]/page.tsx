import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { CatalogForm } from "@/components/admin/catalog-form";
import { db } from "@/lib/db";

export default async function EditCatalogPage({ params }: PageProps<"/mak-admin/kataloglar/[id]">) {
  const { id } = await params;
  const products = await db.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  if (id === "yeni") {
    const count = await db.catalogPdf.count();
    return (
      <>
        <AdminHeader title="Yeni katalog" />
        <CatalogForm id={null} products={products} initial={{ title: "", description: "", coverUrl: null, fileUrl: "", fileSize: null, pageCount: null, order: count, isActive: true, productIds: [] }} />
      </>
    );
  }
  const c = await db.catalogPdf.findUnique({ where: { id }, include: { products: { select: { id: true } } } });
  if (!c) notFound();
  return (
    <>
      <AdminHeader title="Kataloğu düzenle" text={c.title} />
      <CatalogForm id={c.id} products={products} initial={{
        title: c.title, description: c.description ?? "", coverUrl: c.coverUrl, fileUrl: c.fileUrl, fileSize: c.fileSize,
        pageCount: c.pageCount, order: c.order, isActive: c.isActive, productIds: c.products.map((p) => p.id),
      }} />
    </>
  );
}
