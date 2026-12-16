import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function GET(request: NextRequest) {
    const symbol = request.nextUrl.searchParams.get("symbol");

    if (!symbol) {
        return NextResponse.json(
            { error: "Missing symbol" },
            { status: 400 }
        );
    }

    const normalizedSymbol = symbol.toUpperCase();

    try {
        // 1.Check database first
        const stock =
            await prisma.stock.findUnique({
                where: {
                    symbol: normalizedSymbol,
                },
            });

        // 2. Find existing company profile
        const profile = 
            await prisma.companyProfile.findUnique({
                where: {
                    symbol: normalizedSymbol,
                },
            });

       
        // 3. Return 404 if neither record exists
        if (!stock && !profile) {
            return NextResponse.json(
                { error: "Company not found" },
                { status: 404 }
            );
        }

        // 4. Build company information
        const company = {
            symbol: normalizedSymbol,
            companyName: stock?.companyName ??
            profile?.companyName ?? normalizedSymbol,
            price: stock?.currentPrice ?? 
            profile?.price ?? 0,
            change: profile?.change ?? 0,
            changePercentage:
            profile?.changePercentage ?? 0,
            exchange: stock?.market ??
            profile?.exchange ?? "NASDAQ Stockholm",
            industry: profile?.industry ?? "",
            sector: stock?.sector ??
            profile?.sector ?? "",
            website: profile?.website ?? "",
            image: profile?.image ?? "",
            ceo: profile?.ceo ?? "",
            marketCap: profile?.marketCap ?? 0,
            country: profile?.country ?? "Sweden",
        };

       
        return NextResponse.json(company);
    } catch (error) {
        console.error(
            "Company API error:",
            error
        );

        return NextResponse.json(
            {
                error: "Failed to fetch company profile",
            },
            {
                status: 500,
            }
        );
    }
}