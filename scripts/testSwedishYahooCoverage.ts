import { resolve } from "path";
import { PrismaClient } from "../generated/prisma";
import { getHistoricalPrices } from "../lib/services/yahooFinance";

const prisma = new PrismaClient();

const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
    const stocks = await prisma.stockUniverse.findMany({
        where: {active: true},
        select: {
            symbol: true,
            companyName: true,
        },
        orderBy: { symbol: "asc" },
        take: 15,
    });

    console.log("\n===== YAHOO FINANCE COVERAGE TEST =====\n");

    for (const stock of stocks) {
        const yahooSymbol = `${stock.symbol}.ST`;

        try {
            const prices = await getHistoricalPrices(yahooSymbol);

            console.log(
                `SUCCESS | ${stock.symbol} | ${stock.companyName} | ${prices.length} records`
            );
        } catch (error) {
            console.log(
                `FAILED | ${stock.symbol} | ${stock.companyName} | ${
                    error instanceof Error ? error.message : "Unknown error"
                }`
            );
        }

        await delay(2000);
    }

    console.log("\n===== TEST COMPLETED =====");
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });