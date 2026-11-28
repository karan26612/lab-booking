import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const where =
    from && to
      ? { startTime: { gte: new Date(from), lt: new Date(to) } }
      : { startTime: { gte: new Date() } };

  const slots = await prisma.slot.findMany({
    where,
    orderBy: { startTime: "asc" },
    include: { booking: { select: { id: true, userId: true } } },
  });

  return NextResponse.json(
    slots.map((s) => ({
      id: s.id,
      lab: s.lab,
      startTime: s.startTime,
      endTime: s.endTime,
      booked: !!s.booking,
      mine: s.booking?.userId === session.id,
    }))
  );
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN")
    return NextResponse.json({ error: "Admin only" }, { status: 403 });

  const { lab, startTime, endTime } = await req.json();
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (!lab || isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start)
    return NextResponse.json({ error: "Invalid lab or times" }, { status: 400 });

  // Block overlapping slots in the same lab
  const overlap = await prisma.slot.findFirst({
    where: { lab, startTime: { lt: end }, endTime: { gt: start } },
  });
  if (overlap)
    return NextResponse.json(
      { error: "This overlaps an existing slot in the same lab" },
      { status: 409 }
    );

  try {
    const slot = await prisma.slot.create({ data: { lab, startTime: start, endTime: end } });
    return NextResponse.json(slot);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002")
      return NextResponse.json({ error: "This slot already exists" }, { status: 409 });
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}