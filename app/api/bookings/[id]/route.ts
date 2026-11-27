import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function loadOwned(idStr: string) {
  const session = await getSession();
  if (!session) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const booking = await prisma.booking.findUnique({ where: { id: Number(idStr) } });
  if (!booking) return { error: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  if (booking.userId !== session.id && session.role !== "ADMIN")
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { booking };
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const r = await loadOwned(id);
  if (r.error) return r.error;
  await prisma.booking.delete({ where: { id: r.booking!.id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const r = await loadOwned(id);
  if (r.error) return r.error;

  const { slotId, purpose } = await req.json();
  const data: { slotId?: number; purpose?: string | null } = {};
  if (slotId) {
    const slot = await prisma.slot.findUnique({ where: { id: Number(slotId) } });
    if (!slot) return NextResponse.json({ error: "Slot not found" }, { status: 404 });
    if (slot.startTime < new Date())
      return NextResponse.json({ error: "Slot is in the past" }, { status: 400 });
    data.slotId = slot.id;
  }
  if (purpose !== undefined) data.purpose = purpose || null;

  try {
    const updated = await prisma.booking.update({ where: { id: r.booking!.id }, data });
    return NextResponse.json(updated);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002")
      return NextResponse.json({ error: "Slot already booked" }, { status: 409 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}