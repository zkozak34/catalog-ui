"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { catalogSchema, type CatalogInput } from "@/lib/validations/admin";
import { toError, type ActionResult } from "./helpers";

function refresh() {
  revalidatePath("/mak-admin/kataloglar");
  revalidatePath("/katalog");
}

export async function saveCatalog(id: string | null, input: CatalogInput): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = catalogSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const v = parsed.data;
    const data = {
      title: v.title,
      description: v.description || null,
      coverUrl: v.coverUrl || null,
      fileUrl: v.fileUrl,
      fileSize: v.fileSize ?? null,
      pageCount: v.pageCount ?? null,
      order: v.order,
      isActive: v.isActive,
    };
    if (id) {
      const old = await db.catalogPdf.findUnique({ where: { id }, select: { fileUrl: true, coverUrl: true } });
      await db.catalogPdf.update({ where: { id }, data: { ...data, products: { set: v.productIds.map((pid) => ({ id: pid })) } } });
      if (old?.fileUrl && old.fileUrl !== data.fileUrl) await storage.delete(old.fileUrl);
      if (old?.coverUrl && old.coverUrl !== data.coverUrl) await storage.delete(old.coverUrl);
      refresh();
      return { ok: true, id };
    }
    const row = await db.catalogPdf.create({ data: { ...data, products: { connect: v.productIds.map((pid) => ({ id: pid })) } } });
    refresh();
    return { ok: true, id: row.id };
  } catch (e) {
    return toError(e);
  }
}

export async function deleteCatalog(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    const row = await db.catalogPdf.delete({ where: { id } });
    await storage.delete(row.fileUrl);
    if (row.coverUrl) await storage.delete(row.coverUrl);
    refresh();
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
