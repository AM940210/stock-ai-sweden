import { resolve } from "path";
import { PrismaClient } from "../generated/prisma";
import { getHistoricalPrices } from "../lib/services/yahooFinance";
import { ms } from "zod/locales";

const prisma = new PrismaClient();

const stocks = [
    { symbol: "VOLV-B", yahooSymbol: "VOLV-B.ST" },
    { symbol: "ABB", yahooSymbol: "ABB.ST" },
    { symbol: "AAK", yahooSymbol: "AAK.ST" },
    { symbol: "ACAST", yahooSymbol: "ACAST.ST" },
    { symbol: "ERIC-B", yahooSymbol: "ERIC-B.ST" },
];

const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

async function collectMultipleStockPrices() {
    console.log("Starting multi-stock price collection...\n");

    for (const stock of stocks) {
        try {
            console.log(`Collecting ${stock.symbol}...`);

            const prices = await getHistoricalPrices(stock.yahooSymbol);

            if (prices.length === 0) {
                console.log(`No data found for ${stock.symbol}. Skipping.\n`);
                continue;
            }

            let saved = 0;

            for (const price of prices) {
                await prisma.historicalPrice.upsert({
                    where: {
                        symbol_date: {
                            symbol: stock.symbol,
                            date: price.date,
                        },
                    },
                    update: {
                        open: price.open,
                        high: price.high,
                        low: price.low,
                        close: price.close,
                        volume: price.volume,
                    },
                    create: {
                        symbol: stock.symbol,
                        date: price.date,
                        open: price.open,
                        high: price.high,
                        low: price.low,
                        close: price.close,
                        volume: price.volume,
                    },
                });

                saved++;
            }

            console.log(
                `${stock.symbol}: Retieved ${prices.length}, saved ${saved} records.\n`
            );
        } catch (error) {
            console.error(`Failed to collect ${stock.symbol}:`, error);
        }

        // Wait 2 seconds between stocks to reduce request frequency.
        await delay(2000);
    }

    console.log("Multi-stock collection completed.");
}

collectMultipleStockPrices()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });