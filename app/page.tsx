import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "./LogoutButton";
export const instant = false;
export default async function Home() {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) redirect("/login");

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Lab Slot Booking</h1>
        <LogoutButton />
      </div>
      <p className="mt-4">
        Welcome, {user.name} ({user.role})
      </p>
    </main>
  );
}