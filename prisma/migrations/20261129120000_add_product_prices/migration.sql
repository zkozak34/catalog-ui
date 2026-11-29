-- CreateEnum
CREATE TYPE "PriceCurrency" AS ENUM ('TRY', 'EUR', 'USD');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "costPrice" DECIMAL(12,2),
ADD COLUMN     "currency" "PriceCurrency" NOT NULL DEFAULT 'TRY',
ADD COLUMN     "priceExclVat" DECIMAL(12,2),
ADD COLUMN     "priceInclVat" DECIMAL(12,2),
ADD COLUMN     "vatRate" INTEGER NOT NULL DEFAULT 20;

