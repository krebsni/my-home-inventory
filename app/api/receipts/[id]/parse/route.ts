import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";
import { parseReceipt } from "@/app/lib/vision";
import { getConfig } from "@/app/api/config/route";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const config = getConfig();

    if (!config.visionApiUrl || !config.visionApiKey) {
      return NextResponse.json(error("Vision API not configured. Please set API URL and key in settings."), { status: 400 });
    }

    const receipt = await prisma.receipt.findUnique({ where: { id } });
    if (!receipt) {
      return NextResponse.json(error("Receipt not found"), { status: 404 });
    }

    const parsed = await parseReceipt(receipt.imageUrl, config.visionApiUrl, config.visionApiKey, config.modelName);

    await prisma.$transaction(async (tx) => {
      await tx.receipt.update({
        where: { id },
        data: {
          parsedAt: new Date(),
          rawText: JSON.stringify(parsed),
          storeName: parsed.storeName || receipt.storeName,
          totalAmount: parsed.totalAmount || receipt.totalAmount,
          purchaseDate: parsed.purchaseDate ? new Date(parsed.purchaseDate) : null,
        },
      });

      await tx.receiptItem.deleteMany({ where: { receiptId: id } });

      for (const item of parsed.items) {
        const existingProducts = await tx.product.findMany({
          where: {
            name: { contains: item.name },
          },
          take: 1,
        });

        await tx.receiptItem.create({
          data: {
            receiptId: id,
            productId: existingProducts[0]?.id || null,
            rawText: item.name,
            quantity: item.quantity,
            unit: item.unit,
            price: item.price,
            estimatedShelfLifeDays: item.estimatedShelfLifeDays,
          },
        });
      }
    });

    const updatedReceipt = await prisma.receipt.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, category: { select: { id: true, name: true, icon: true } } } },
          },
        },
      },
    });

    return NextResponse.json(ok(updatedReceipt));
  } catch (e) {
    console.error("POST /api/receipts/[id]/parse:", e);
    const message = e instanceof Error ? e.message : "Failed to parse receipt";
    return NextResponse.json(error(message), { status: 500 });
  }
}
