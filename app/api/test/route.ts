import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const stocks = await prisma.stock.findMany({
      take: 5,
    });

    return Response.json({
      success: true,
      stocks,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { success: false, error: "Database connection failed"},
      { status: 500 }
    );
  }
}