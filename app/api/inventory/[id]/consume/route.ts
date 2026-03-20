import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { quantity, notes } = body;

    const item = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json(error("Inventory item not found"), { status: 404 });
    }

    const consumeQty = quantity ?? item.quantity;

    await prisma.$transaction([
      prisma.inventoryItem.update({
        where: { id },
        data: {
          quantity: Math.max(0, item.quantity - consumeQty),
          status: item.quantity - consumeQty <= 0 ? "OUT_OF_STOCK" : item.quantity - consumeQty <= 1 ? "LOW" : "IN_STOCK",
        },
      }),
      prisma.stockMovement.create({
        data: {
          inventoryItemId: id,
          type: "CONSUMED",
          quantity: consumeQty,
          date: new Date(),
          notes: notes || "Marked as consumed/ran out",
        },
      }),
    ]);

    const updated = await prisma.inventoryItem.findUnique({
      where: { id },
      include: {
        product: {
          include: { category: { select: { id: true, name: true, icon: true } } },
        },
      },
    });

    return NextResponse.json(ok(updated));
  } catch (e) {
    console.error("POST /api/inventory/[id]/consume:", e);
    return NextResponse.json(error("Failed to mark as consumed"), { status: 500 });
  }
}
