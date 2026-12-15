import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateTechnicalIndicators } from "@/lib/technicalIndicators";
import { updateStockSchema } from "@/lib/validators/stock";


export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ symbol: string }> }
){
    try {
        const { symbol } = await params;
        const decodedSymbol = decodeURIComponent(symbol);

        const stock = await prisma.stock.findUnique({
            where: { symbol: decodedSymbol },
        });

        if (!stock) {
            return NextResponse.json(
                { error: "Stock not found" },
                { status: 404 }
            );
        }

        const history = await prisma.historicalPrice.findMany({
            where: { symbol: decodedSymbol },
            orderBy: { date: "asc" },
        });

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

        const technicalData =
            pricePoints.length > 0
                ? calculateTechnicalIndicators(pricePoints)
                : [];

        return NextResponse.json({
            stock,
            historicalPriceCount: history.length,
            prices: technicalData,
        });
    } catch (error) {
        console.error("Stock details API error:", error);

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: Request,
    context: { params: Promise<{ symbol: string }>}
){
    try {
        const { symbol } = await context.params;

        const body = await request.json();

        const result = updateStockSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    error: "Validation failed",
                    issues: result.error.flatten().fieldErrors,
                },
                {
                    status: 400,
                }
            );
        }

        const existingStock = await prisma.stock.findUnique({
            where: {
                symbol,
            },
        });

        if (!existingStock) {
            return NextResponse.json(
                {
                    error: "Stock not found",
                },
                {
                    status: 404,
                }
            );
        }

        const updatedStock = await prisma.stock.update({
            where: {
                symbol,
            },
            data: result.data
        });

        return NextResponse.json(updatedStock);
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                error: "Internal server error",
            },
            {
                status: 500,
            }
        );
    }
}

export async function DELETE(
    request: Request,
    context: { params: Promise<{ symbol: string }> }
){
    try {
        const { symbol } = await context.params;

        const existingStock = await prisma.stock.findUnique({
            where: {
                symbol,
            },
        });

        if (!existingStock) {
            return NextResponse.json(
                {
                    error: "Stock not found",
                },
                {
                    status: 404,
                }
            );
        }

        await prisma.stock.delete({
            where: {
                symbol,
            },
        });

        return NextResponse.json(
            {
                message: `Stock ${symbol} deleted successfuly.`,
            },
            {
                status: 200,
            }
        );
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                error: "Internal server error",
            },
            {
                status: 500,
            }
        );
    }
}