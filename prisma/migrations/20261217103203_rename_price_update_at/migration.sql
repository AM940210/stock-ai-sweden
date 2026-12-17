/*
  Warnings:

  - You are about to drop the column `priceUpdateAt` on the `Stock` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Stock" DROP COLUMN "priceUpdateAt",
ADD COLUMN     "priceUpdatedAt" TIMESTAMP(3);
