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
  if (!Number.isInteger(slotId))
    return NextResponse.json({ error: "Invalid slot" }, { status: 400 });

  await prisma.$transaction([
    prisma.booking.deleteMany({ where: { slotId } }),
    prisma.slot.deleteMany({ where: { id: slotId } }),
  ]);
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const { id } = await params;
  const slotId = Number(id);
  if (!Number.isInteger(slotId))
    return NextResponse.json({ error: "Invalid slot" }, { status: 400 });

  const body = await req.json().catch(() => ({}));
  const lab = String(body.lab ?? "").trim();
  const start = new Date(body.startTime);
  const end = new Date(body.endTime);
  if (!lab || isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start)
    return NextResponse.json({ error: "Invalid lab or times" }, { status: 400 });

  const overlap = await prisma.slot.findFirst({
    where: { id: { not: slotId }, lab, startTime: { lt: end }, endTime: { gt: start } },
  });
  if (overlap)
    return NextResponse.json(
      { error: "This overlaps another slot in the same lab" },
      { status: 409 }
    );

  try {
    const slot = await prisma.slot.update({
      where: { id: slotId },
      data: { lab, startTime: start, endTime: end },
    });
    return NextResponse.json(slot);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002")
      return NextResponse.json({ error: "This slot already exists" }, { status: 409 });
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}