import { Suspense } from "react";
import Nav from "@/components/Nav";
import MyBookings from "@/components/MyBookings";

export default function Dashboard() {
  return (
    <main className="p-4 sm:p-6 max-w-5xl mx-auto w-full">
      <Suspense fallback={<p>Loading...</p>}>
        <Nav />
      </Suspense>
      <h1 className="text-2xl font-bold mt-6">My Bookings</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <MyBookings />
      </Suspense>
    </main>
  );
}