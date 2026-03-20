import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";
import type { MovementType } from "@/app/generated/prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as MovementType | null;
    const inventoryItemId = searchParams.get("inventoryItemId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (inventoryItemId) where.inventoryItemId = inventoryItemId;

    const [movements, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        include: {
          inventoryItem: {
            include: {
              product: { select: { id: true, name: true } },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { date: "desc" },
      }),
      prisma.stockMovement.count({ where }),
    ]);

    return NextResponse.json(ok(movements, { total, page, limit }));
  } catch (e) {
    console.error("GET /api/movements:", e);
    return NextResponse.json(error("Failed to fetch movements"), { status: 500 });
  }
}
