-- CreateTable
CREATE TABLE "_InquiryToProduct" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_InquiryToProduct_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_InquiryToProduct_B_index" ON "_InquiryToProduct"("B");

-- AddForeignKey
ALTER TABLE "_InquiryToProduct" ADD CONSTRAINT "_InquiryToProduct_A_fkey" FOREIGN KEY ("A") REFERENCES "Inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_InquiryToProduct" ADD CONSTRAINT "_InquiryToProduct_B_fkey" FOREIGN KEY ("B") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Mevcut tekli ürün seçimlerini yeni ilişkiye taşı
INSERT INTO "_InquiryToProduct" ("A", "B")
SELECT "id", "productId" FROM "Inquiry" WHERE "productId" IS NOT NULL;

-- DropForeignKey
ALTER TABLE "Inquiry" DROP CONSTRAINT "Inquiry_productId_fkey";

-- AlterTable
ALTER TABLE "Inquiry" DROP COLUMN "productId";
