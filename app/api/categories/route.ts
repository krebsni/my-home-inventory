import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(ok(categories));
  } catch (e) {
    console.error("GET /api/categories:", e);
    return NextResponse.json(error("Failed to fetch categories"), { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, parentId, icon } = body;

    if (!name) {
      return NextResponse.json(error("Name is required"), { status: 400 });
    }

    const id = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

    const category = await prisma.category.create({
      data: { id, name, parentId, icon },
    });

    return NextResponse.json(ok(category), { status: 201 });
  } catch (e) {
    console.error("POST /api/categories:", e);
    return NextResponse.json(error("Failed to create category"), { status: 500 });
  }
}
