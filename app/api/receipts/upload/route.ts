import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/db";
import { ok, error } from "@/app/lib/api";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const storeName = formData.get("storeName") as string | null;
    const totalAmount = formData.get("totalAmount");

    if (!file) {
      return NextResponse.json(error("No file provided"), { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const ext = file.name.split(".").pop() || "jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const filepath = path.join(uploadsDir, filename);

    await writeFile(filepath, buffer);

    const receipt = await prisma.receipt.create({
      data: {
        imageUrl: `/uploads/${filename}`,
        storeName: storeName || null,
        totalAmount: totalAmount ? parseFloat(totalAmount as string) : null,
      },
    });

    return NextResponse.json(ok(receipt), { status: 201 });
  } catch (e) {
    console.error("POST /api/receipts/upload:", e);
    return NextResponse.json(error("Failed to upload receipt"), { status: 500 });
  }
}

export async function GET() {
  try {
    const receipts = await prisma.receipt.findMany({
      include: {
        _count: { select: { items: true } },
      },
      orderBy: { uploadDate: "desc" },
    });

    return NextResponse.json(ok(receipts));
  } catch (e) {
    console.error("GET /api/receipts/upload:", e);
    return NextResponse.json(error("Failed to fetch receipts"), { status: 500 });
  }
}
