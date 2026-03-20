import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const receipt = await prisma.receipt.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, category: { select: { id: true, name: true, icon: true } } } },
          },
        },
      },
    });

    if (!receipt) {
      return NextResponse.json(error("Receipt not found"), { status: 404 });
    }

    return NextResponse.json(ok(receipt));
  } catch (e) {
    console.error("GET /api/receipts/[id]:", e);
    return NextResponse.json(error("Failed to fetch receipt"), { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.receipt.delete({ where: { id } });
    return NextResponse.json(ok({ success: true }));
  } catch (e) {
    console.error("DELETE /api/receipts/[id]:", e);
    return NextResponse.json(error("Failed to delete receipt"), { status: 500 });
  }
}
