import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID TKML diperlukan" }, { status: 400 });
  }

  try {
    const proposal = await prisma.rabProposal.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!proposal) {
      return NextResponse.json({ error: "Data TKML tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(proposal);
  } catch (error: any) {
    console.error("Error fetching proposal:", error);
    return NextResponse.json({ error: error.message || "Gagal mengambil data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, businessType, items } = body;

    if (!id || !name || !businessType) {
      return NextResponse.json(
        { error: "ID TKML, Nama TKML, dan Jenis Usaha wajib diisi" },
        { status: 400 }
      );
    }

    // DB Transaction to upsert proposal and replace items
    const result = await prisma.$transaction(async (tx) => {
      // 1. Upsert proposal
      const proposal = await tx.rabProposal.upsert({
        where: { id },
        create: {
          id,
          name,
          businessType,
        },
        update: {
          name,
          businessType,
        },
      });

      // 2. Delete existing items
      await tx.rabItem.deleteMany({
        where: { proposalId: id },
      });

      // 3. Create new items
      if (items && items.length > 0) {
        await tx.rabItem.createMany({
          data: items.map((item: any) => ({
            name: item.name,
            quantity: Number(item.quantity) || 0,
            unit: item.unit || "",
            unitPrice: Number(item.unitPrice) || 0,
            total: Number(item.total) || 0,
            category: item.category,
            notes: item.notes || "",
            proposalId: id,
          })),
        });
      }

      // Return complete data
      return tx.rabProposal.findUnique({
        where: { id },
        include: { items: true },
      });
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error saving proposal:", error);
    return NextResponse.json({ error: error.message || "Gagal menyimpan data" }, { status: 500 }); // Wait, status code 5500 is a typo. Let's make it 500
  }
}
