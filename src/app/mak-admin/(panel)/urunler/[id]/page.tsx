import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { db, PRODUCT_PRICE_FIELDS_VISIBLE } from "@/lib/db";

export default async function EditProductPage({ params }: PageProps<"/mak-admin/urunler/[id]">) {
  const { id } = await params;
  const [categories, catalogs] = await Promise.all([
    db.category.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    db.catalogPdf.findMany({ orderBy: { order: "asc" }, select: { id: true, title: true } }),
  ]);
  if (id === "yeni") {
    const count = await db.product.count();
    return (
      <>
        <AdminHeader title="Yeni ürün" />
        <ProductForm id={null} categories={categories} catalogs={catalogs} initial={{ name: "", slug: "", categoryId: "", summary: "", description: "", specs: [], images: [], isFeatured: false, isPublished: true, order: count, catalogIds: [], costPrice: "", priceExclVat: "", priceInclVat: "", vatRate: 20, currency: "TRY" }} />
      </>
    );
  }
  const p = await db.product.findUnique({ where: { id }, include: { catalogs: { select: { id: true } } }, omit: { ...PRODUCT_PRICE_FIELDS_VISIBLE } });
  if (!p) notFound();
  return (
    <>
      <AdminHeader title="Ürünü düzenle" text={p.name} />
      <ProductForm id={p.id} categories={categories} catalogs={catalogs} initial={{
        name: p.name, slug: p.slug, categoryId: p.categoryId, summary: p.summary ?? "", description: p.description ?? "",
        specs: (Array.isArray(p.specs) ? p.specs : []) as { key: string; value: string }[],
        images: p.images, isFeatured: p.isFeatured, isPublished: p.isPublished, order: p.order, catalogIds: p.catalogs.map((c) => c.id),
        costPrice: p.costPrice?.toString() ?? "", priceExclVat: p.priceExclVat?.toString() ?? "", priceInclVat: p.priceInclVat?.toString() ?? "",
        vatRate: p.vatRate, currency: p.currency,
      }} />
    </>
  );
}
