"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const links = [
    { href: "/", label: "Book a Slot" },
    { href: "/dashboard", label: "My Bookings" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];
  return (
    <nav className="flex flex-wrap gap-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            path === l.href
              ? "bg-indigo-600 text-white shadow"
              : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}