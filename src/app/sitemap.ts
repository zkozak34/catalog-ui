import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.product.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } });
  const pages = ["", "/urunler", "/kurumsal", "/katalog", "/iletisim"].map((p) => ({ url: `${SITE_URL}${p}` }));
  return [...pages, ...products.map((p) => ({ url: `${SITE_URL}/urunler/${p.slug}`, lastModified: p.updatedAt }))];
}
