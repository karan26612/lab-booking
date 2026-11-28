import { Suspense } from "react";
import Nav from "@/components/Nav";
import AdminPanel from "@/components/AdminPanel";
import { requireAdmin } from "@/lib/auth";

async function AdminGate() {
  await requireAdmin();
  return <AdminPanel />;
}

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Nav />
      </Suspense>
      <div>
        <h1 className="text-3xl font-extrabold text-indigo-950">Admin Panel</h1>
        <p className="mt-1 text-gray-500">Manage lab slots and all bookings.</p>
      </div>
      <Suspense fallback={<p>Loading...</p>}>
        <AdminGate />
      </Suspense>
    </main>
  );
}