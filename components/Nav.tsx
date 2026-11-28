import Link from "next/link";
import { requireUser } from "@/lib/auth";
import LogoutButton from "@/app/LogoutButton";

export default async function Nav() {
  const user = await requireUser();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 bg-white border rounded-lg shadow-sm p-3">
      <nav className="flex flex-wrap gap-4 font-medium">
        <Link href="/" className="hover:text-blue-600">Book a Slot</Link>
        <Link href="/dashboard" className="hover:text-blue-600">My Bookings</Link>
        {user.role === "ADMIN" && (
          <Link href="/admin" className="hover:text-blue-600">Admin</Link>
        )}
      </nav>
      <div className="flex items-center gap-3 text-sm">
        <span>{user.name} ({user.role})</span>
        <LogoutButton />
      </div>
    </header>
  );
}