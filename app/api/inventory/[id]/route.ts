import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const item = await prisma.inventoryItem.findUnique({
      where: { id },
      include: {
        product: {
          include: { category: { select: { id: true, name: true, icon: true } } },
        },
        movements: { orderBy: { date: "desc" } },
      },
    });

    if (!item) {
      return NextResponse.json(error("Inventory item not found"), { status: 404 });
    }

    return NextResponse.json(ok(item));
  } catch (e) {
    console.error("GET /api/inventory/[id]:", e);
    return NextResponse.json(error("Failed to fetch inventory item"), { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { quantity, unit, expiryDate, purchasePrice, status, notes } = body;

    const item = await prisma.inventoryItem.update({
      where: { id },
      data: { quantity, unit, expiryDate: expiryDate ? new Date(expiryDate) : undefined, purchasePrice, status, notes },
      include: {
        product: {
          include: { category: { select: { id: true, name: true, icon: true } } },
        },
      },
    });

    return NextResponse.json(ok(item));
  } catch (e) {
    console.error("PUT /api/inventory/[id]:", e);
    return NextResponse.json(error("Failed to update inventory item"), { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.inventoryItem.delete({ where: { id } });
    return NextResponse.json(ok({ success: true }));
  } catch (e) {
    console.error("DELETE /api/inventory/[id]:", e);
    return NextResponse.json(error("Failed to delete inventory item"), { status: 500 });
  }
}
