import { Suspense } from "react";
import Nav from "@/components/Nav";
import AdminPanel from "@/components/AdminPanel";
import { requireAdmin } from "@/lib/auth";

async function AdminGate() {
  await requireAdmin(); // non-admins are redirected to "/"
  return <AdminPanel />;
}

export default function AdminPage() {
  return (
    <main className="p-4 sm:p-6 max-w-5xl mx-auto w-full">
      <Suspense fallback={<p>Loading...</p>}>
        <Nav />
      </Suspense>
      <h1 className="text-2xl font-bold mt-6">Admin Panel</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <AdminGate />
      </Suspense>
    </main>
  );
}