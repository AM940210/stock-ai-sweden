import { PrismaClient } from "../generated/prisma";
import { getHistoricalPrices } from "../lib/services/yahooFinance";

const prisma = new PrismaClient();

const symbol = "VOLV-B";
const yahooSymbol = "VOLV-B.ST";

async function collectStockPrices() {
    try {
        console.log(`Starting collection for ${symbol}...`);

        const prices = await getHistoricalPrices(yahooSymbol);

        console.log(`Retrieved ${prices.length} prices.`);

        if (prices.length === 0) {
            throw new Error("No prices available. Nothing saved.");
        }

        let saved = 0;

        for (const price of prices) {
            await prisma.historicalPrice.upsert({
                where: {
                    symbol_date: {
                        symbol,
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
                    symbol,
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

        console.log(`Successfully saved ${saved} prices for ${symbol}.`);
    } catch (error) {
        console.error("Collection failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

collectStockPrices();