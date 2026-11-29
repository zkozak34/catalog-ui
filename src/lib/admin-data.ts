import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";

// Yönetim paneline ait okumalar. Genel sayfalar bunu import etmemelidir (vergi bilgisi, SEO dahil tüm ayar alanları döner).

export const getAdminSettings = cache(async () => db.siteSetting.findUnique({ where: { id: "main" } }));

export const getAdminPage = cache(async (key: string) => {
  const row = await db.pageContent.findUnique({ where: { key } });
  return {
    title: row?.title ?? key,
    seoTitle: row?.seoTitle ?? null,
    seoDescription: row?.seoDescription ?? null,
    data: (row?.data ?? {}) as Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  };
});
