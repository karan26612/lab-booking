import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const { id } = await params;
  const slotId = Number(id);
  await prisma.$transaction([
    prisma.booking.deleteMany({ where: { slotId } }),
    prisma.slot.deleteMany({ where: { id: slotId } }),
  ]);
  return NextResponse.json({ ok: true });
}