import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";
import type { ItemStatus } from "@/app/generated/prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as ItemStatus | null;
    const categoryId = searchParams.get("categoryId");
    const expiringSoon = searchParams.get("expiringSoon");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }
    if (categoryId) {
      where.product = { categoryId };
    }
    if (expiringSoon === "true") {
      where.expiryDate = {
        lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        gte: new Date(),
      };
      where.status = { not: "OUT_OF_STOCK" };
    }

    const [items, total] = await Promise.all([
      prisma.inventoryItem.findMany({
        where,
        include: {
          product: {
            include: { category: { select: { id: true, name: true, icon: true } } },
          },
        },
        skip,
        take: limit,
        orderBy: { expiryDate: "asc" },
      }),
      prisma.inventoryItem.count({ where }),
    ]);

    return NextResponse.json(ok(items, { total, page, limit }));
  } catch (e) {
    console.error("GET /api/inventory:", e);
    return NextResponse.json(error("Failed to fetch inventory"), { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, quantity, unit, purchaseDate, expiryDate, purchasePrice, notes } = body;

    if (!productId || quantity === undefined) {
      return NextResponse.json(error("productId and quantity are required"), { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json(error("Product not found"), { status: 404 });
    }

    const item = await prisma.inventoryItem.create({
      data: {
        productId,
        quantity,
        unit: unit || product.defaultUnit,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        purchasePrice,
        notes,
      },
      include: {
        product: {
          include: { category: { select: { id: true, name: true, icon: true } } },
        },
      },
    });

    await prisma.stockMovement.create({
      data: {
        inventoryItemId: item.id,
        type: "ADDED",
        quantity,
        date: new Date(),
        notes: "Initial stock entry",
      },
    });

    return NextResponse.json(ok(item), { status: 201 });
  } catch (e) {
    console.error("POST /api/inventory:", e);
    return NextResponse.json(error("Failed to add to inventory"), { status: 500 });
  }
}
