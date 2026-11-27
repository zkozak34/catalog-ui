"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { toError, type ActionResult } from "./helpers";

type Model = "category" | "product" | "catalog";

// Sıralamada öğeyi bir yukarı/aşağı taşır; tüm sıra değerlerini 0..n olarak yeniden yazar.
export async function moveItem(model: Model, id: string, dir: "up" | "down"): Promise<ActionResult> {
  try {
    await assertAdmin();
    const delegate =
      model === "category" ? db.category : model === "product" ? db.product : db.catalogPdf;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows: { id: string }[] = await (delegate as any).findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      select: { id: true },
    });
    const i = rows.findIndex((r) => r.id === id);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= rows.length) return { ok: true };
    [rows[i], rows[j]] = [rows[j], rows[i]];
    await db.$transaction(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rows.map((r, idx) => (delegate as any).update({ where: { id: r.id }, data: { order: idx } })),
    );
    revalidatePath("/mak-admin", "layout");
    revalidatePath("/urunler");
    revalidatePath("/katalog");
    revalidatePath("/");
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
