"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { PAGE_SCHEMAS } from "@/lib/page-schemas";
import { toError, type ActionResult } from "./helpers";

const payload = z.object({
  data: z.record(z.string(), z.unknown()),
  seoTitle: z.string().trim().max(160),
  seoDescription: z.string().trim().max(320),
});

export async function savePage(key: string, input: unknown): Promise<ActionResult> {
  try {
    await assertAdmin();
    if (!PAGE_SCHEMAS[key]) return { ok: false, error: "Bilinmeyen sayfa." };
    const parsed = payload.safeParse(input);
    if (!parsed.success || JSON.stringify(parsed.data.data).length > 100_000) return { ok: false, error: "Geçersiz içerik." };
    const v = parsed.data;
    await db.pageContent.upsert({
      where: { key },
      update: { data: v.data as object, seoTitle: v.seoTitle || null, seoDescription: v.seoDescription || null },
      create: { key, title: PAGE_SCHEMAS[key].title, data: v.data as object, seoTitle: v.seoTitle || null, seoDescription: v.seoDescription || null },
    });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
