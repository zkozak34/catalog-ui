"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { clientIp, hit, isLimited } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendInquiryNotification } from "@/lib/mail";
import { inquirySchema, type InquiryInput } from "@/lib/validations/inquiry";

export type InquiryResult = { ok: true } | { ok: false; error: string };

export async function submitInquiry(input: InquiryInput, turnstileToken?: string | null): Promise<InquiryResult> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Geçersiz form" };
  const v = parsed.data;

  // Bot tuzağı doluysa başarılıymış gibi davran, kaydetme
  if (v.website) return { ok: true };

  // Spam / seçici DDoS koruması: IP başına 10 dakikada 5, tüm site için saatte 100 talep
  const ip = clientIp(await headers());
  const ipKey = `inquiry:ip:${ip}`;
  if (isLimited(ipKey, 5, 10 * 60_000) || isLimited("inquiry:global", 100, 60 * 60_000)) {
    return { ok: false, error: "Çok fazla talep gönderdiniz. Lütfen biraz sonra tekrar deneyin." };
  }
  hit(ipKey, 10 * 60_000);
  hit("inquiry:global", 60 * 60_000);

  if (!(await verifyTurnstile(turnstileToken, ip))) {
    return { ok: false, error: "Güvenlik doğrulaması başarısız. Lütfen sayfayı yenileyip tekrar deneyin." };
  }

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
