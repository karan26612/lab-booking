import { Suspense } from "react";
import Nav from "@/components/Nav";
import SlotBrowser from "@/components/SlotBrowser";

export default function Home() {
  return (
    <main className="p-6 max-w-4xl mx-auto">
      <Suspense fallback={<p>Loading...</p>}>
        <Nav />
      </Suspense>
      <h1 className="text-2xl font-bold mt-6">Available Lab Slots</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SlotBrowser />
      </Suspense>
    </main>
  );
}