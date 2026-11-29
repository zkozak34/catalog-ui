import type { MetadataRoute } from "next";
import { listSitemapProducts } from "@/lib/public-data";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listSitemapProducts();
  const pages = ["", "/urunler", "/kurumsal", "/katalog", "/iletisim"].map((p) => ({ url: `${SITE_URL}${p}` }));
  return [...pages, ...products.map((p) => ({ url: `${SITE_URL}/urunler/${p.slug}`, lastModified: p.updatedAt }))];
}
