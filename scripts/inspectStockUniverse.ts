import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

async function main() {
    const totalUniverse = await prisma.stockUniverse.count({
        where: { active: true },
    });

    const totalStocks = await prisma.stock.count();

    const historicalRecords = await prisma.historicalPrice.count();

    const universeSamples = await prisma.stockUniverse.findMany({
        where: { active: true },
        take: 20,
        orderBy: { symbol: "asc" },
        select: {
            symbol: true,
            companyName: true,
            exchange: true,
            market: true,
        },
    });

    const registeredStocks = await prisma.stock.findMany({
        select: {
            symbol: true,
            companyName: true,
        },
        orderBy: { symbol: "asc" },
    });

    console.log("\n===== INVESTAI DATABASE REPOST ======");

    console.log("\nActive stock universe:", totalUniverse);
    console.log("Registered stocks:", totalStocks);
    console.log("Historical price records:", historicalRecords);

    console.log("\n===== FIRST 20 STOCKS =====");
    console.table(universeSamples);

    console.log("\n===== REGISTERED STOCKS =====");
    console.table(registeredStocks);
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });