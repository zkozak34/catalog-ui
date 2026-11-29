import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";

/**
 * Genel sitenin TEK veri erişim noktası.
 *
 * Kural: genel sayfalar (src/app/(public), sitemap, kök layout) veritabanını doğrudan değil,
 * yalnızca buradaki fonksiyonlarla okur. Her sorguda açık `select` vardır; böylece bir tabloya
 * yeni (hassas) sütun eklense bile genel sayfaya/RSC çıktısına kendiliğinden sızmaz.
 * Müşteri, talep ve satış tablolarına bu dosyadan erişim YOKTUR ve eklenmemelidir.
 */

const productCard = {
  id: true, name: true, slug: true, summary: true, images: true,
  category: { select: { name: true, slug: true } },
} as const;

export const getPublicSettings = cache(async () =>
  db.siteSetting.findUnique({
    where: { id: "main" },
    select: {
      companyName: true, tagline: true, phones: true, email: true, address: true,
      mapLat: true, mapLng: true, mapEmbedUrl: true, whatsappNumber: true, whatsappText: true,
      seoTitle: true, seoDescription: true,
    },
  }),
);

// Sayfa içeriği: key'e göre JSON verisi (eksikse boş nesne)
export const getPublicPage = cache(async (key: string) => {
  const row = await db.pageContent.findUnique({ where: { key }, select: { title: true, seoTitle: true, seoDescription: true, data: true } });
  return {
    title: row?.title ?? key,
    seoTitle: row?.seoTitle ?? null,
    seoDescription: row?.seoDescription ?? null,
    data: (row?.data ?? {}) as Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  };
});

export const listActiveCategories = (take?: number) =>
  db.category.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    take,
    select: { id: true, name: true, slug: true, description: true },
  });

export const listFeaturedProducts = (take: number) =>
  db.product.findMany({
    where: { isPublished: true, isFeatured: true },
    orderBy: { order: "asc" },
    take,
    select: productCard,
  });

export const searchPublishedProducts = ({ categorySlug, q }: { categorySlug?: string; q?: string }) =>
  db.product.findMany({
    where: {
      isPublished: true,
      category: { isActive: true, ...(categorySlug ? { slug: categorySlug } : {}) },
      ...(q
        ? { OR: [
            { name: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ] }
        : {}),
    },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    select: productCard,
  });

export const getPublishedProduct = (slug: string) =>
  db.product.findFirst({
    where: { slug, isPublished: true },
    select: {
      id: true, name: true, slug: true, summary: true, description: true, specs: true, images: true, categoryId: true,
      category: { select: { name: true, slug: true } },
      catalogs: { where: { isActive: true }, orderBy: { order: "asc" }, select: { id: true, title: true, fileUrl: true, fileSize: true } },
    },
  });

export const listRelatedProducts = (categoryId: string, excludeId: string, take = 3) =>
  db.product.findMany({
    where: { isPublished: true, categoryId, NOT: { id: excludeId } },
    orderBy: { order: "asc" },
    take,
    select: productCard,
  });

/** İletişim formundaki ürün seçimi */
export const listProductOptions = () =>
  db.product.findMany({ where: { isPublished: true }, orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } });

export const listActiveCatalogs = () =>
  db.catalogPdf.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    select: { id: true, title: true, description: true, coverUrl: true, fileUrl: true, fileSize: true, pageCount: true },
  });

export const listSitemapProducts = () =>
  db.product.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } });
