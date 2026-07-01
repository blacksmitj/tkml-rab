import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id"); // ID TKML
  const version = searchParams.get("version"); // Optional versionName

  if (!id) {
    return NextResponse.json({ error: "ID TKML diperlukan" }, { status: 400 });
  }

  try {
    // If version is requested specifically
    if (version) {
      const proposal = await prisma.rabProposal.findFirst({
        where: {
          participantId: id,
          versionName: version,
        },
        include: { items: true },
      });

      if (!proposal) {
        return NextResponse.json({ error: "Versi RAB tidak ditemukan" }, { status: 404 });
      }

      return NextResponse.json(proposal);
    }

    // Otherwise, fetch participant and their version list
    const participant = await prisma.participant.findUnique({
      where: { id },
      include: {
        proposals: {
          select: {
            id: true,
            versionName: true,
            updatedAt: true,
          },
          orderBy: {
            updatedAt: "desc",
          },
        },
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Data TKML tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({
      id: participant.id,
      name: participant.name,
      businessType: participant.businessType,
      versions: participant.proposals,
    });
  } catch (error: any) {
    console.error("Error fetching proposals:", error);
    return NextResponse.json({ error: error.message || "Gagal mengambil data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, name, businessType, versionName, items } = body;

    const actualVersionName = (versionName || "Versi 1").trim();

    if (!id || !name || !businessType) {
      return NextResponse.json(
        { error: "ID TKML, Nama TKML, dan Jenis Usaha wajib diisi" },
        { status: 400 }
      );
    }

    // DB Transaction to save participant and their specific version
    const result = await prisma.$transaction(async (tx) => {
      // 1. Upsert participant
      await tx.participant.upsert({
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

      // 2. Upsert proposal version
      const proposal = await tx.rabProposal.upsert({
        where: {
          participantId_versionName: {
            participantId: id,
            versionName: actualVersionName,
          },
        },
        create: {
          participantId: id,
          versionName: actualVersionName,
          name,
          businessType,
        },
        update: {
          name,
          businessType,
        },
      });

      // 3. Replace items
      await tx.rabItem.deleteMany({
        where: { proposalId: proposal.id },
      });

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
            proposalId: proposal.id,
          })),
        });
      }

      // Return complete saved proposal
      return tx.rabProposal.findUnique({
        where: { id: proposal.id },
        include: { items: true },
      });
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error saving proposal version:", error);
    return NextResponse.json({ error: error.message || "Gagal menyimpan data" }, { status: 500 });
  }
}
