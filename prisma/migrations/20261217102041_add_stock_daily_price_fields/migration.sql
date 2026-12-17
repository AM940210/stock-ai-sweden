-- AlterTable
ALTER TABLE "Stock" ADD COLUMN     "dailyChange" DOUBLE PRECISION,
ADD COLUMN     "dailyChangePercent" DOUBLE PRECISION,
ADD COLUMN     "previousClose" DOUBLE PRECISION,
ADD COLUMN     "priceUpdateAt" TIMESTAMP(3);
