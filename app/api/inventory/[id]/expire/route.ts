import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { notes } = body;

    const item = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json(error("Inventory item not found"), { status: 404 });
    }

    await prisma.$transaction([
      prisma.inventoryItem.update({
        where: { id },
        data: { status: "EXPIRED", quantity: 0 },
      }),
      prisma.stockMovement.create({
        data: {
          inventoryItemId: id,
          type: "EXPIRED",
          quantity: item.quantity,
          date: new Date(),
          notes: notes || "Marked as expired",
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
    console.error("POST /api/inventory/[id]/expire:", e);
    return NextResponse.json(error("Failed to mark as expired"), { status: 500 });
  }
}
