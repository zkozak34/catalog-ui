import { z } from "zod";

const optStr = (max = 5000) => z.string().trim().max(max).optional().or(z.literal(""));
const num = z.number({ error: "Sayı girin" }).int().min(0).max(100000);

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Ad en az 2 karakter olmalı").max(120),
  slug: z.string().trim().max(140).regex(/^[a-z0-9-]*$/, "Yalnızca küçük harf, rakam ve tire").optional().or(z.literal("")),
  description: optStr(500),
  imageUrl: z.string().max(500).nullable().optional(),
  order: num,
  isActive: z.boolean(),
});
export type CategoryInput = z.infer<typeof categorySchema>;

// Fiyat: boş ya da en çok 2 ondalıklı pozitif sayı (virgül veya nokta)
const priceStr = z.union([z.literal(""), z.string().trim().regex(/^\d{1,10}([.,]\d{1,2})?$/, "Geçerli bir tutar girin (örn. 1250,50)")]);

export const productSchema = z.object({
  name: z.string().trim().min(2, "Ad en az 2 karakter olmalı").max(160),
  slug: z.string().trim().max(180).regex(/^[a-z0-9-]*$/, "Yalnızca küçük harf, rakam ve tire").optional().or(z.literal("")),
  categoryId: z.string().min(1, "Kategori seçin"),
  summary: optStr(300),
  description: optStr(10000),
  specs: z.array(z.object({ key: z.string().trim().min(1, "Özellik adı boş olamaz").max(80), value: z.string().trim().min(1, "Değer boş olamaz").max(300) })).max(50),
  images: z.array(z.string().max(500)).max(12),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  order: num,
  catalogIds: z.array(z.string()),
  costPrice: priceStr,
  priceExclVat: priceStr,
  priceInclVat: priceStr,
  vatRate: z.number({ error: "KDV oranı girin" }).int("Tam sayı girin").min(0).max(100),
  currency: z.enum(["TRY", "EUR", "USD"]),
});
export type ProductInput = z.infer<typeof productSchema>;

export const catalogSchema = z.object({
  title: z.string().trim().min(2, "Başlık en az 2 karakter olmalı").max(160),
  description: optStr(1000),
  coverUrl: z.string().max(500).nullable().optional(),
  fileUrl: z.string().min(1, "PDF dosyası yükleyin").max(500),
  fileSize: z.number().int().nullable().optional(),
  pageCount: z.number({ error: "Sayı girin" }).int().min(1).max(5000).nullable().optional(),
  order: num,
  isActive: z.boolean(),
  productIds: z.array(z.string()),
});
export type CatalogInput = z.infer<typeof catalogSchema>;

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2, "Şirket adı gerekli").max(160),
  tagline: optStr(300),
  phones: z.string().max(1000), // satır başına bir telefon
  email: z.union([z.literal(""), z.email("Geçerli e-posta girin")]),
  address: optStr(500),
  taxOffice: optStr(100),
  taxNumber: z.union([z.literal(""), z.string().trim().regex(/^\d{10,11}$/, "Vergi no 10 haneli (TCKN için 11 haneli) olmalı")]),
  mapLat: z.number().min(-90).max(90).nullable(),
  mapLng: z.number().min(-180).max(180).nullable(),
  mapEmbedUrl: z.union([z.literal(""), z.url("Geçerli URL girin")]),
  whatsappNumber: z.string().trim().max(20).regex(/^[0-9+\s]*$/, "Yalnızca rakam girin (örn. 905325744955)"),
  whatsappText: optStr(300),
  instagram: z.union([z.literal(""), z.url("Geçerli URL girin")]),
  facebook: z.union([z.literal(""), z.url("Geçerli URL girin")]),
  linkedin: z.union([z.literal(""), z.url("Geçerli URL girin")]),
  youtube: z.union([z.literal(""), z.url("Geçerli URL girin")]),
  seoTitle: optStr(160),
  seoDescription: optStr(320),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

const optText = (max: number) => z.string().trim().max(max);
export const CUSTOMER_STATUSES = ["LEAD", "ACTIVE", "PASSIVE"] as const;

export const customerSchema = z.object({
  companyName: z.string().trim().min(2, "Firma adı en az 2 karakter olmalı").max(160),
  contactName: optText(120),
  email: z.union([z.literal(""), z.string().trim().max(160).pipe(z.email("Geçerli bir e-posta girin"))]),
  phone: optText(30),
  taxOffice: optText(100),
  taxNumber: z.union([z.literal(""), z.string().trim().regex(/^\d{10,11}$/, "Vergi no 10 haneli (TCKN için 11 haneli) olmalı")]),
  address: optText(500),
  city: optText(80),
  district: optText(80),
  country: z.string().trim().min(2, "Ülke girin").max(80),
  website: z.union([z.literal(""), z.string().trim().max(200).regex(/^https?:\/\/\S+$/i, "http:// veya https:// ile başlayan bir adres girin")]),
  notes: optText(5000),
  status: z.enum(CUSTOMER_STATUSES),
});
export type CustomerInput = z.infer<typeof customerSchema>;

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih girin");
const numErr = { error: "Sayı girin" };

export const saleItemSchema = z.object({
  productId: z.string().nullable(),
  name: z.string().trim().min(1, "Satır açıklaması boş olamaz").max(200),
  quantity: z.number(numErr).gt(0, "Adet 0'dan büyük olmalı").max(1_000_000),
  unitPrice: z.number(numErr).min(0, "Fiyat negatif olamaz").max(1_000_000_000),
  vatRate: z.number(numErr).int("KDV tam sayı olmalı").min(0).max(100),
  discountPct: z.number(numErr).min(0, "İskonto 0-100 arası olmalı").max(100, "İskonto 0-100 arası olmalı"),
});

export const saleSchema = z.object({
  customerId: z.string().min(1, "Müşteri seçin"),
  date: dateStr,
  dueDate: z.union([z.literal(""), dateStr]),
  status: z.enum(["PENDING", "PAID", "CANCELLED"]),
  currency: z.enum(["TRY", "EUR", "USD"]),
  notes: z.string().trim().max(2000),
  items: z.array(saleItemSchema).min(1, "En az bir satır ekleyin").max(100),
});
export type SaleInput = z.infer<typeof saleSchema>;
