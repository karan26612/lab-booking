import { requireUser } from "@/lib/auth";
import LogoutButton from "@/app/LogoutButton";
import NavLinks from "@/components/NavLinks";

export default async function Nav() {
  const user = await requireUser();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/80 p-3 shadow-sm ring-1 ring-black/5 backdrop-blur">
      <div className="flex flex-wrap items-center gap-4">
        <span className="px-1 text-lg font-bold text-indigo-700">LabSlot</span>
        <NavLinks isAdmin={user.role === "ADMIN"} />
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right text-sm leading-tight">
          <p className="font-semibold text-gray-800">{user.name}</p>
          <p
            className={`text-xs font-medium ${
              user.role === "ADMIN" ? "text-fuchsia-600" : "text-gray-500"
            }`}
          >
            {user.role}
          </p>
        </div>
        <LogoutButton />
      </div>
    </header>
  );
}