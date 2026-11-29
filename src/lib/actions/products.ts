"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { productSchema, type ProductInput } from "@/lib/validations/admin";
import { toError, type ActionResult } from "./helpers";

const price = (s: string) => (s ? s.replace(",", ".") : null);

function refresh() {
  revalidatePath("/mak-admin/urunler");
  revalidatePath("/urunler");
  revalidatePath("/");
}

export async function saveProduct(id: string | null, input: ProductInput): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const v = parsed.data;
    const data = {
      name: v.name,
      slug: v.slug || slugify(v.name),
      categoryId: v.categoryId,
      summary: v.summary || null,
      description: v.description || null,
      specs: v.specs,
      images: v.images,
      isFeatured: v.isFeatured,
      isPublished: v.isPublished,
      order: v.order,
      costPrice: price(v.costPrice),
      priceExclVat: price(v.priceExclVat),
      priceInclVat: price(v.priceInclVat),
      vatRate: v.vatRate,
      currency: v.currency,
      catalogs: { set: v.catalogIds.map((cid) => ({ id: cid })) },
    };
    if (!data.slug) return { ok: false, error: "Geçerli bir slug üretilemedi." };
    if (id) {
      const old = await db.product.findUnique({ where: { id }, select: { images: true } });
      await db.product.update({ where: { id }, data });
      for (const url of old?.images ?? []) if (!v.images.includes(url)) await storage.delete(url);
      refresh();
      return { ok: true, id };
    }
    const row = await db.product.create({ data: { ...data, catalogs: { connect: v.catalogIds.map((cid) => ({ id: cid })) } } });
    refresh();
    return { ok: true, id: row.id };
  } catch (e) {
    return toError(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    const row = await db.product.delete({ where: { id } });
    for (const url of row.images) await storage.delete(url);
    refresh();
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
