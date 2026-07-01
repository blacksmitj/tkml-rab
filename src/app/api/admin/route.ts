import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const proposals = await prisma.rabProposal.findMany({
      include: {
        items: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(proposals);
  } catch (error: any) {
    console.error("Error fetching proposals in admin:", error);
    return NextResponse.json(
      { error: error.message || "Gagal mengambil data admin" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID TKML diperlukan" }, { status: 400 });
  }

  try {
    await prisma.rabProposal.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "RAB berhasil dihapus" });
  } catch (error: any) {
    console.error("Error deleting proposal in admin:", error);
    return NextResponse.json(
      { error: error.message || "Gagal menghapus data" },
      { status: 500 }
    );
  }
}
