import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateTechnicalIndicators } from "@/lib/technicalIndicators";
import { calculateStockScore } from "@/lib/stockScreener";
import type { FinancialMetrics } from "@/lib/types";

export async function GET(request: NextRequest) {
    try {
        // Get and validate limit
        const limitParam = request.nextUrl.searchParams.get("limit");
        const parsedLimit = Number(limitParam);

        const limit = limitParam && Number.isFinite(parsedLimit)
            ? Math.max(1, Math.min(parsedLimit, 100))
            : 50;

        // 1. Get stocks from Stock table
        const stocks = await prisma.stock.findMany({
            take: limit,
            orderBy: {
                symbol: "asc",
            },
        });

        const symbols = stocks.map((stock) => stock.symbol);

        // 2. Fetch financial metrics and historical prices
        const [allMetrics, allHistory] = await Promise.all([
            prisma.financialMetric.findMany({
                where: {
                    symbol: {
                        in: symbols,
                    },
                },
            }),

            prisma.historicalPrice.findMany({
                where: {
                    symbol: {
                        in: symbols,
                    },
                },
                orderBy: {
                    date: "asc",
                },
            }),
        ]);

        // 3. Group data by stock symbol
        const metricsMap = new Map(
            allMetrics.map((metric) => [metric.symbol, metric])
        );

        const historyMap = new Map<string, typeof allHistory>();

        for (const item of allHistory) {
            const existing = historyMap.get(item.symbol) ?? [];
            existing.push(item);
            historyMap.set(item.symbol, existing);
        }

        // 4. Calculate scores for each stock
        const results = stocks.map((stock) => {
            const metrics = metricsMap.get(stock.symbol) ?? null;
            const history = historyMap.get(stock.symbol) ?? [];

            const pricePoints = history.map((item) => ({
                date: item.date.toISOString(),
                open: item.open,
                high: item.high,
                low: item.low,
                close: item.close,
                volume: item.volume,
                change: item.change,
                changePercent: item.changePercent,
                vwap: item.vwap,
            }));

            let technical = null;

            if (pricePoints.length > 0) {
                const technicalData =
                    calculateTechnicalIndicators(pricePoints);

                const latest =
                    technicalData[technicalData.length - 1];

                if (latest) {
                    technical = {
                        close: latest.close,
                        sma20: latest.sma20,
                        sma50: latest.sma50,
                        sma200: latest.sma200,
                        rsi14: latest.rsi14,
                        macd: latest.macd,
                        macdSignal: latest.macdSignal,
                    };
                }
            }

            const score = calculateStockScore(
                metrics as FinancialMetrics | null,
                technical
            );

            const missingData: string[] = [];

            if (!metrics) {
                missingData.push("Financial metrics");
            }

            if (history.length === 0) {
                missingData.push("Historical prices");
            }

            if (!technical) {
                missingData.push("Technical indicators");
            }

            return {
                symbol: stock.symbol,
                companyName: stock.companyName,
                market: stock.market,
                currency: stock.currency,
                sector: stock.sector,
                industry: stock.industry,

                // Latest stock price information
                currentPrice: stock.currentPrice,
                previousClose: stock.previousClose,
                dailyChange: stock.dailyChange,
                dailyChangePercent: stock.dailyChangePercent,
                pricesUpdatedAt: stock.priceUpdatedAt,

                score: score.score,
                label: score.label,

                fundamentalsScore: score.fundamentalsScore,
                valuationScore: score.valuationScore,
                technicalScore: score.technicalScore,

                analysisStatus:
                    missingData.length === 0 ? "complete" : "partial",

                missingData,

                reasons: score.reasons,
                technical,
                metrics,
                historicalPriceCount: history.length,
            };
        });

        // 5. Sort highest score first
        results.sort((a, b) => b.score - a.score);

        return NextResponse.json({
            count: results.length,
            results,
        });

    } catch (error) {
        console.error("Screener error:", error);

        return NextResponse.json(
            {
                error: "Failed to run stock screener",
            },
            {
                status: 500,
            }
        );
    }
}