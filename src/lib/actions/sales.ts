"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { calcLine, calcTotals, centsToDecimal } from "@/lib/sales";
import { saleSchema, type SaleInput } from "@/lib/validations/admin";
import { toError, type ActionResult } from "./helpers";

function refresh(id?: string) {
  revalidatePath("/mak-admin/satislar");
  if (id) revalidatePath(`/mak-admin/fatura/${id}`);
}

// Müşteri bilgilerinin o anki hali (fatura geçmişi bozulmasın diye satışta saklanır)
async function snapshotOf(customerId: string) {
  const c = await db.customer.findUnique({ where: { id: customerId } });
  if (!c) return null;
  return {
    companyName: c.companyName, contactName: c.contactName, email: c.email, phone: c.phone,
    taxOffice: c.taxOffice, taxNumber: c.taxNumber, address: c.address, city: c.city,
    district: c.district, country: c.country,
  };
}

// MKP-2026-0001 biçiminde, yıla göre sıralı numara
async function nextNumber(year: number) {
  const prefix = `MKP-${year}-`;
  const last = await db.sale.findFirst({ where: { number: { startsWith: prefix } }, orderBy: { number: "desc" }, select: { number: true } });
  const n = last ? parseInt(last.number.slice(prefix.length), 10) + 1 : 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

const asDate = (s: string) => new Date(`${s}T00:00:00.000Z`);

function buildItems(v: SaleInput) {
  return v.items.map((it, i) => {
    const r = calcLine(it);
    return {
      productId: it.productId,
      name: it.name,
      quantity: it.quantity.toFixed(3),
      unitPrice: it.unitPrice.toFixed(2),
      vatRate: it.vatRate,
      discountPct: it.discountPct.toFixed(2),
      lineNet: centsToDecimal(r.net),
      lineVat: centsToDecimal(r.vat),
      order: i,
    };
  });
}

export async function saveSale(id: string | null, input: SaleInput): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = saleSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const v = parsed.data;

    const t = calcTotals(v.items);
    const common = {
      date: asDate(v.date),
      dueDate: v.dueDate ? asDate(v.dueDate) : null,
      status: v.status,
      currency: v.currency,
      notes: v.notes || null,
      subtotal: centsToDecimal(t.subtotal),
      discountTotal: centsToDecimal(t.discountTotal),
      netTotal: centsToDecimal(t.netTotal),
      vatTotal: centsToDecimal(t.vatTotal),
      total: centsToDecimal(t.total),
    };

    // Ürün id'leri geçerli mi (silinmiş ürüne bağ kurma)
    const pids = v.items.map((i) => i.productId).filter((x): x is string => Boolean(x));
    if (pids.length) {
      const found = await db.product.count({ where: { id: { in: pids } } });
      if (found !== new Set(pids).size) return { ok: false, error: "Seçilen ürünlerden biri bulunamadı." };
    }

    if (id) {
      const old = await db.sale.findUnique({ where: { id }, select: { customerId: true } });
      if (!old) return { ok: false, error: "Satış bulunamadı." };
      // Müşteri değişmediyse eski bilgi kopyası korunur
      const snap = old.customerId === v.customerId ? undefined : await snapshotOf(v.customerId);
      if (snap === null) return { ok: false, error: "Müşteri bulunamadı." };
      await db.$transaction([
        db.saleItem.deleteMany({ where: { saleId: id } }),
        db.sale.update({
          where: { id },
          data: { ...common, customerId: v.customerId, ...(snap ? { customerSnapshot: snap } : {}), items: { create: buildItems(v) } },
        }),
      ]);
      refresh(id);
      return { ok: true, id };
    }

    const snap = await snapshotOf(v.customerId);
    if (!snap) return { ok: false, error: "Müşteri bulunamadı." };
    // Eşzamanlı kayıtta numara çakışırsa yeniden dene
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const row = await db.sale.create({
          data: { ...common, number: await nextNumber(Number(v.date.slice(0, 4))), customerId: v.customerId, customerSnapshot: snap, items: { create: buildItems(v) } },
        });
        refresh(row.id);
        return { ok: true, id: row.id };
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002" && attempt < 3) continue;
        throw e;
      }
    }
    return { ok: false, error: "Satış numarası üretilemedi." };
  } catch (e) {
    return toError(e);
  }
}

export async function deleteSale(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    await db.sale.delete({ where: { id } });
    refresh();
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}

export async function setSaleStatus(id: string, status: "PENDING" | "PAID" | "CANCELLED"): Promise<ActionResult> {
  try {
    await assertAdmin();
    await db.sale.update({ where: { id }, data: { status } });
    refresh(id);
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
