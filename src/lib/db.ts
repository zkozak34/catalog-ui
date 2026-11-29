import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Güvenlik: fiyat/maliyet alanları varsayılan olarak HİÇBİR sorguda dönmez.
// Böylece genel sitedeki bir sorgu yanlışlıkla bu alanları sayfaya/JSON'a sızdıramaz.
// Yalnızca yönetim paneli, ilgili sorguda açıkça `omit: PRODUCT_PRICE_FIELDS_VISIBLE` verir.
const makeClient = () =>
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
    omit: {
      product: { costPrice: true, priceExclVat: true, priceInclVat: true, vatRate: true, currency: true },
    },
  });

export const PRODUCT_PRICE_FIELDS_VISIBLE = {
  costPrice: false,
  priceExclVat: false,
  priceInclVat: false,
  vatRate: false,
  currency: false,
} as const;

const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof makeClient> };

export const db = globalForPrisma.prisma ?? makeClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
