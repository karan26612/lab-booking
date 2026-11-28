import { Suspense } from "react";
import Nav from "@/components/Nav";
import MyBookings from "@/components/MyBookings";

export default function Dashboard() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Nav />
      </Suspense>
      <div>
        <h1 className="text-3xl font-extrabold text-indigo-950">My Bookings</h1>
        <p className="mt-1 text-gray-500">Reschedule, edit or cancel your reservations.</p>
      </div>
      <Suspense fallback={<p>Loading...</p>}>
        <MyBookings />
      </Suspense>
    </main>
  );
}