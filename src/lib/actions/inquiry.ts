"use server";

import { db } from "@/lib/db";
import { sendInquiryNotification } from "@/lib/mail";
import { inquirySchema, type InquiryInput } from "@/lib/validations/inquiry";

export type InquiryResult = { ok: true } | { ok: false; error: string };

export async function submitInquiry(input: InquiryInput): Promise<InquiryResult> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Geçersiz form" };
  const v = parsed.data;

  // Bot tuzağı doluysa başarılıymış gibi davran, kaydetme
  if (v.website) return { ok: true };

  const product = v.productId
    ? await db.product.findUnique({ where: { id: v.productId }, select: { id: true, name: true } })
    : null;

  await db.inquiry.create({
    data: {
      type: v.type,
      name: v.name,
      email: v.email || null,
      phone: v.phone || null,
      company: v.company || null,
      message: v.message,
      productId: product?.id ?? null,
    },
  });

  // Bildirim hatası talebi etkilemez
  await sendInquiryNotification({ ...v, productName: product?.name });
  return { ok: true };
}
