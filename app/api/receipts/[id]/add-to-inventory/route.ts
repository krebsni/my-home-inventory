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
    const { itemIds, purchaseDate } = body;

    const receipt = await prisma.receipt.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!receipt) {
      return NextResponse.json(error("Receipt not found"), { status: 404 });
    }

    const itemsToAdd = itemIds
      ? receipt.items.filter((item) => itemIds.includes(item.id))
      : receipt.items;

    const inventoryItems = [];
    const effectivePurchaseDate = purchaseDate 
      ? new Date(purchaseDate) 
      : receipt.purchaseDate 
        ? new Date(receipt.purchaseDate) 
        : receipt.uploadDate;

    for (const item of itemsToAdd) {
      let productId = item.productId;

      if (!productId) {
        const existingProducts = await prisma.product.findMany({
          where: { name: { contains: item.rawText } },
          take: 1,
        });

        if (existingProducts.length > 0) {
          productId = existingProducts[0].id;
        } else {
          const uncategorized = await prisma.category.findUnique({
            where: { id: "other" },
          });

          if (uncategorized) {
            const newProduct = await prisma.product.create({
              data: {
                name: item.rawText,
                categoryId: uncategorized.id,
                defaultUnit: item.unit || "pcs",
              },
            });
            productId = newProduct.id;
          }
        }
      }

      if (!productId) {
        continue;
      }

      const expiryDate = item.estimatedShelfLifeDays
        ? new Date(effectivePurchaseDate.getTime() + item.estimatedShelfLifeDays * 24 * 60 * 60 * 1000)
        : null;

      const inventoryItem = await prisma.inventoryItem.create({
        data: {
          productId,
          quantity: item.quantity || 1,
          unit: item.unit || "pcs",
          purchaseDate: effectivePurchaseDate,
          expiryDate,
          purchasePrice: item.price,
        },
        include: {
          product: {
            include: { category: { select: { id: true, name: true, icon: true } } },
          },
        },
      });

      await prisma.stockMovement.create({
        data: {
          inventoryItemId: inventoryItem.id,
          type: "ADDED",
          quantity: inventoryItem.quantity,
          date: new Date(),
          notes: `Added from receipt ${receipt.id}`,
        },
      });

      inventoryItems.push(inventoryItem);
    }

    return NextResponse.json(ok({ added: inventoryItems.length, items: inventoryItems }));
  } catch (e) {
    console.error("POST /api/receipts/[id]/add-to-inventory:", e);
    return NextResponse.json(error("Failed to add to inventory"), { status: 500 });
  }
}
