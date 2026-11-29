"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { settingsSchema, type SettingsInput } from "@/lib/validations/admin";
import { toError, type ActionResult } from "./helpers";

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  try {
    await assertAdmin();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const v = parsed.data;
    const data = {
      companyName: v.companyName,
      tagline: v.tagline || null,
      phones: v.phones.split("\n").map((p) => p.trim()).filter(Boolean),
      email: v.email || null,
      address: v.address || null,
      taxOffice: v.taxOffice || null,
      taxNumber: v.taxNumber || null,
      mapLat: v.mapLat,
      mapLng: v.mapLng,
      mapEmbedUrl: v.mapEmbedUrl || null,
      whatsappNumber: v.whatsappNumber.replace(/\D/g, "") || null,
      whatsappText: v.whatsappText || null,
      socialLinks: { instagram: v.instagram, facebook: v.facebook, linkedin: v.linkedin, youtube: v.youtube },
      seoTitle: v.seoTitle || null,
      seoDescription: v.seoDescription || null,
    };
    await db.siteSetting.upsert({ where: { id: "main" }, update: data, create: { id: "main", ...data } });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
