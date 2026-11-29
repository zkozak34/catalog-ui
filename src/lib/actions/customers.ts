"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerSchema, type CustomerInput } from "@/lib/validations/admin";
import { toError, type ActionResult } from "./helpers";

function refresh() {
  revalidatePath("/mak-admin/musteriler");
  revalidatePath("/mak-admin/talepler", "layout");
}

// Boş string'leri veritabanında null olarak sakla
const nul = (s: string) => (s ? s : null);

function toData(v: CustomerInput) {
  return {
    companyName: v.companyName,
    contactName: nul(v.contactName),
    email: nul(v.email),
    phone: nul(v.phone),
    taxOffice: nul(v.taxOffice),
    taxNumber: nul(v.taxNumber),
    address: nul(v.address),
    city: nul(v.city),
    district: nul(v.district),
    country: v.country,
    website: nul(v.website),
    notes: nul(v.notes),
    status: v.status,
  };
}

export async function saveCustomer(id: string | null, input: CustomerInput): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = customerSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const data = toData(parsed.data);
    if (id) {
      await db.customer.update({ where: { id }, data });
      refresh();
      return { ok: true, id };
    }
    const row = await db.customer.create({ data });
    refresh();
    return { ok: true, id: row.id };
  } catch (e) {
    return toError(e);
  }
}

export async function deleteCustomer(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    // Bağlı talepler silinmez; ilişki onDelete: SetNull ile düşer
    await db.customer.delete({ where: { id } });
    refresh();
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}

/** Talepteki bilgilerle potansiyel müşteri oluşturur ve talebi ona bağlar. */
export async function createCustomerFromInquiry(inquiryId: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    const inq = await db.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inq) return { ok: false, error: "Talep bulunamadı." };
    if (inq.customerId) return { ok: false, error: "Bu talep zaten bir müşteriye bağlı." };
    const row = await db.customer.create({
      data: {
        companyName: inq.company?.trim() || inq.name,
        contactName: inq.company?.trim() ? inq.name : null,
        email: inq.email,
        phone: inq.phone,
        status: "LEAD",
        inquiries: { connect: { id: inq.id } },
      },
    });
    refresh();
    return { ok: true, id: row.id };
  } catch (e) {
    return toError(e);
  }
}

/** Talebi mevcut bir müşteriye bağlar; customerId null ise bağı kaldırır. */
export async function linkInquiryToCustomer(inquiryId: string, customerId: string | null): Promise<ActionResult> {
  try {
    await assertAdmin();
    await db.inquiry.update({ where: { id: inquiryId }, data: { customerId } });
    refresh();
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
