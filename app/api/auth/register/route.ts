import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (name.length < 2 || name.length > 60)
    return NextResponse.json({ error: "Name must be 2 to 60 characters" }, { status: 400 });
  if (!EMAIL_RE.test(email) || email.length > 100)
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  if (password.length < 6 || password.length > 100)
    return NextResponse.json({ error: "Password must be 6 to 100 characters" }, { status: 400 });

  const exists = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
  });
  if (exists)
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10) },
  });
  await createSession(user);
  return NextResponse.json({ id: user.id, name: user.name, role: user.role });
}