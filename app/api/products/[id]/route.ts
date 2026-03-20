import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, icon: true } },
        inventoryItems: { orderBy: { purchaseDate: "desc" }, take: 10 },
        priceHistory: { orderBy: { date: "desc" }, take: 20 },
      },
    });

    if (!product) {
      return NextResponse.json(error("Product not found"), { status: 404 });
    }

    return NextResponse.json(ok(product));
  } catch (e) {
    console.error("GET /api/products/[id]:", e);
    return NextResponse.json(error("Failed to fetch product"), { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, categoryId, brand, defaultUnit, defaultShelfLifeDays } = body;

    const product = await prisma.product.update({
      where: { id },
      data: { name, categoryId, brand, defaultUnit, defaultShelfLifeDays },
      include: { category: { select: { id: true, name: true, icon: true } } },
    });

    return NextResponse.json(ok(product));
  } catch (e) {
    console.error("PUT /api/products/[id]:", e);
    return NextResponse.json(error("Failed to update product"), { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json(ok({ success: true }));
  } catch (e) {
    console.error("DELETE /api/products/[id]:", e);
    return NextResponse.json(error("Failed to delete product"), { status: 500 });
  }
}
