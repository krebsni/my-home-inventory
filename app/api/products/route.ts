import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (search) {
      where.name = { contains: search };
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, icon: true } },
          _count: { select: { inventoryItems: true } },
        },
        skip,
        take: limit,
        orderBy: { name: "asc" },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json(ok(products, { total, page, limit }));
  } catch (e) {
    console.error("GET /api/products:", e);
    return NextResponse.json(error("Failed to fetch products"), { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, categoryId, brand, defaultUnit, defaultShelfLifeDays } = body;

    if (!name || !categoryId) {
      return NextResponse.json(error("Name and categoryId are required"), { status: 400 });
    }

    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return NextResponse.json(error("Category not found"), { status: 404 });
    }

    const product = await prisma.product.create({
      data: { name, categoryId, brand, defaultUnit, defaultShelfLifeDays },
      include: { category: { select: { id: true, name: true, icon: true } } },
    });

    return NextResponse.json(ok(product), { status: 201 });
  } catch (e) {
    console.error("POST /api/products:", e);
    return NextResponse.json(error("Failed to create product"), { status: 500 });
  }
}
