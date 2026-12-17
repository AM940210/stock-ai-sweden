import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLatestPrice } from "@/lib/services/yahooFinance";

type stockTicker = {
    symbol: string;
    yahooSymbol: string;
};

const STOCKS: stockTicker[] = [
    { symbol: "VOLV-B", yahooSymbol: "VOLV-B.ST"},
    { symbol: "ABB", yahooSymbol: "ABB.ST" },
    { symbol: "AAK", yahooSymbol: "AAK.ST" },
    { symbol: "ACAST", yahooSymbol: "ACAST.ST" },
    { symbol: "ERIC-B", yahooSymbol: "ERIC-B.ST"},
];

export async function POST() {
    try {
        const results = await Promise.allSettled(
            STOCKS.map(async (stock) => {
                // 1. Fetch Latest available price
                const latest = await getLatestPrice(stock.yahooSymbol);

                // 2. Update the stock in PostgresSQL
                const updated = await prisma.stock.updateMany({
                    where: {
                        symbol: stock.symbol,
                    },
                    data: {
                        currentPrice: latest.price,
                        previousClose: latest.previousClose,
                        dailyChange: latest.change,
                        dailyChangePercent: latest.changePercent,
                        priceUpdatedAt: latest.date,
                    },
                });

                if (updated.count === 0) {
                    throw new Error(
                        `Stock ${stock.symbol} not found in database`
                    );
                }

                return {
                    symbol: stock.symbol,
                    price: latest.price,
                    previousClose: latest.previousClose,
                    change: latest.change,
                    changePercent: latest.changePercent,
                    date: latest.date,
                };
            })
        );

        const successful = results
            .filter(
                (result) => result.status === "fulfilled"
            )
            .map((result) =>
                result.status === "fulfilled"
                    ? result.value
                    : null
            );

        const failed = results
            .filter(
                (result) => result.status === "rejected"
            )
            .map((result, index) => ({
                symbol: STOCKS[
                    results.indexOf(result)
                ].symbol,
                error:
                    result.status === "rejected"
                        ? String(result.reason)
                        : "Unknown error",
            }));

        return NextResponse.json({
            success: failed.length === 0,
            updatedCount: successful.length,
            failedCount: failed.length,
            updatedStocks: successful,
            failedStocks: failed,
        });
    } catch (error) {
        console.error("Price update error:", error);

        return NextResponse.json(
            { error: "Failed to update stock prices" },
            { status: 500 }
        );
    }
}
