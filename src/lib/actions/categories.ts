"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { categorySchema, type CategoryInput } from "@/lib/validations/admin";
import { toError, type ActionResult } from "./helpers";

function refresh() {
  revalidatePath("/mak-admin/kategoriler");
  revalidatePath("/urunler");
  revalidatePath("/");
}

export async function saveCategory(id: string | null, input: CategoryInput): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const v = parsed.data;
    const data = {
      name: v.name,
      slug: v.slug || slugify(v.name),
      description: v.description || null,
      imageUrl: v.imageUrl || null,
      order: v.order,
      isActive: v.isActive,
    };
    if (!data.slug) return { ok: false, error: "Geçerli bir slug üretilemedi." };
    if (id) {
      const old = await db.category.findUnique({ where: { id }, select: { imageUrl: true } });
      await db.category.update({ where: { id }, data });
      if (old?.imageUrl && old.imageUrl !== data.imageUrl) await storage.delete(old.imageUrl);
      refresh();
      return { ok: true, id };
    }
    const row = await db.category.create({ data });
    refresh();
    return { ok: true, id: row.id };
  } catch (e) {
    return toError(e);
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    const row = await db.category.delete({ where: { id } });
    if (row.imageUrl) await storage.delete(row.imageUrl);
    refresh();
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
