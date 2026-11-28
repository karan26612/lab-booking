import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookings = await prisma.booking.findMany({
    where: session.role === "ADMIN" ? {} : { userId: session.id },
    include: { slot: true, user: { select: { name: true, email: true } } },
    orderBy: { slot: { startTime: "asc" } },
  });
  return NextResponse.json(bookings);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const slotId = Number(body.slotId);
  const purpose = String(body.purpose ?? "").trim();

  if (!Number.isInteger(slotId))
    return NextResponse.json({ error: "Invalid slot" }, { status: 400 });
  if (purpose.length > 200)
    return NextResponse.json({ error: "Purpose is too long (max 200 characters)" }, { status: 400 });

  const slot = await prisma.slot.findUnique({ where: { id: slotId } });
  if (!slot) return NextResponse.json({ error: "Slot not found" }, { status: 404 });
  if (slot.startTime <= new Date())
    return NextResponse.json({ error: "This slot has already started" }, { status: 400 });

  try {
    // slotId is @unique, so the database rejects a second booking of the same slot
    const booking = await prisma.booking.create({
      data: { slotId: slot.id, userId: session.id, purpose: purpose || null },
    });
    return NextResponse.json(booking);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002")
      return NextResponse.json({ error: "Slot already booked" }, { status: 409 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}