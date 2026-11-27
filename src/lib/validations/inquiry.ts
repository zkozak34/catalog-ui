import { z } from "zod";
import { PHONE_REGEX } from "@/lib/phone";

export const inquirySchema = z.object({
  type: z.enum(["CONTACT", "QUOTE"]),
  name: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalı").max(100),
  email: z.union([z.literal(""), z.email("Geçerli bir e-posta girin")]),
  phone: z.union([z.literal(""), z.string().trim().regex(PHONE_REGEX, "Telefonu +90 (5XX) XXX XX XX biçiminde girin")]).optional(),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Mesaj en az 10 karakter olmalı").max(3000),
  productId: z.string().optional().or(z.literal("")),
  // Bot tuzağı: gerçek kullanıcılar boş bırakır
  website: z.string().max(200).optional(),
}).refine((v) => v.email || v.phone, {
  message: "E-posta veya telefon alanlarından en az biri gerekli",
  path: ["email"],
});

export type InquiryInput = z.infer<typeof inquirySchema>;
