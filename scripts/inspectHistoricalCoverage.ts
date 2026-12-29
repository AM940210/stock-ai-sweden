import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

async function main() {
    const coverage = await prisma.historicalPrice.groupBy({
        by: ["symbol"],
        _count: {
            symbol: true,
        },
        _min: {
            date: true,
        },
        _max: {
            date: true,
        },
        orderBy: {
            symbol: "asc",
        },
    });

    console.log("\n===== HISTORICAL PRICE COVERAGE =====");
    console.log("Companies with historical prices:", coverage.length);

    console.table(
        coverage.map((item) => ({
            symbol: item.symbol,
            records: item._count.symbol,
            firstDate: item._min.date?.toISOString().slice(0, 10),
            lastDate: item._max.date?.toISOString().slice(0, 10),
        }))
    );
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });