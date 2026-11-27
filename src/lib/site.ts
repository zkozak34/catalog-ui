import { cache } from "react";
import { db } from "@/lib/db";

export const getSettings = cache(async () => {
  return db.siteSetting.findUnique({ where: { id: "main" } });
});

// Sayfa içeriği: key'e göre JSON verisini döndürür (eksikse boş nesne).
export const getPage = cache(async (key: string) => {
  const row = await db.pageContent.findUnique({ where: { key } });
  return {
    title: row?.title ?? key,
    seoTitle: row?.seoTitle ?? null,
    seoDescription: row?.seoDescription ?? null,
    data: (row?.data ?? {}) as Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  };
});

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const NAV = [
  { href: "/", label: "Anasayfa" },
  { href: "/urunler", label: "Ürünlerimiz" },
  { href: "/kurumsal", label: "Hakkımızda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/iletisim", label: "İletişim" },
] as const;
