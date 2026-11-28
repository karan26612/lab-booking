import { Suspense } from "react";
import Nav from "@/components/Nav";
import SlotBrowser from "@/components/SlotBrowser";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Nav />
      </Suspense>
      <div>
        <h1 className="text-3xl font-extrabold text-indigo-950">Available Lab Slots</h1>
        <p className="mt-1 text-gray-500">Pick a date, choose a slot and book it instantly.</p>
      </div>
      <Suspense fallback={<p>Loading...</p>}>
        <SlotBrowser />
      </Suspense>
    </main>
  );
}