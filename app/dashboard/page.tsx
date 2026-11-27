import { Suspense } from "react";
import Nav from "@/components/Nav";
import MyBookings from "@/components/MyBookings";

export default function Dashboard() {
  return (
    <main className="p-6 max-w-4xl mx-auto">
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