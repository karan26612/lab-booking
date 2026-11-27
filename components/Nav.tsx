import Link from "next/link";
import { requireUser } from "@/lib/auth";
import LogoutButton from "@/app/LogoutButton";

export default async function Nav() {
  const user = await requireUser();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
      <nav className="flex gap-4 font-medium">
        <Link href="/">Book a Slot</Link>
        <Link href="/dashboard">My Bookings</Link>
        {user.role === "ADMIN" && <Link href="/admin">Admin</Link>}
      </nav>
      <div className="flex items-center gap-3 text-sm">
        <span>{user.name} ({user.role})</span>
        <LogoutButton />
      </div>
    </header>
  );
}