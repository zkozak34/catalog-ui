import { z } from "zod";
import { PHONE_REGEX } from "@/lib/phone";

export const inquirySchema = z.object({
  type: z.enum(["CONTACT", "QUOTE"]),
  name: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalı").max(100),
  email: z.string().trim().min(1, "E-posta zorunludur").pipe(z.email("Geçerli bir e-posta girin")),
  phone: z.string().trim().min(1, "Telefon zorunludur").regex(PHONE_REGEX, "Telefonu +90 (5XX) XXX XX XX biçiminde girin"),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Mesaj en az 10 karakter olmalı").max(3000),
  productIds: z.array(z.string()).max(20, "En fazla 20 ürün seçebilirsiniz").optional(),
  // Bot tuzağı: gerçek kullanıcılar boş bırakır
  website: z.string().max(200).optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
