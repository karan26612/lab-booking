"use client";
import { useCallback, useEffect, useState } from "react";

type Booking = {
  id: number;
  purpose: string | null;
  slot: { id: number; lab: string; startTime: string; endTime: string };
  user: { name: string; email: string };
};
type Slot = { id: number; lab: string; startTime: string; booked: boolean };

const fmt = (d: string) =>
  new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [free, setFree] = useState<Slot[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [newSlot, setNewSlot] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [b, s] = await Promise.all([fetch("/api/bookings"), fetch("/api/slots")]);
    if (b.ok) setBookings(await b.json());
    if (s.ok) setFree((await s.json()).filter((x: Slot) => !x.booked));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel(id: number) {
    if (!confirm("Cancel this booking?")) return;
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    setMsg("Booking cancelled");
    load();
  }

  async function reschedule(id: number) {
    if (!newSlot) return;
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: Number(newSlot) }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Booking updated" : data.error || "Failed");
    setEditing(null);
    setNewSlot("");
    load();
  }

  if (loading) return <p className="mt-6">Loading...</p>;
  if (bookings.length === 0)
    return <p className="mt-6 text-gray-500">No bookings yet.</p>;

  return (
    <section className="mt-6 space-y-3">
      {msg && <p className="text-sm font-medium">{msg}</p>}
      {bookings.map((b) => (
        <div
          key={b.id}
          className="bg-white border rounded-lg p-4 space-y-2 shadow-sm"
        >
          <p className="font-semibold">{b.slot.lab}</p>
          <p className="text-sm">
            {fmt(b.slot.startTime)} → {fmt(b.slot.endTime)}
          </p>
          {b.purpose && (
            <p className="text-sm text-gray-500">Purpose: {b.purpose}</p>
          )}
          {editing === b.id ? (
            <div className="flex flex-wrap gap-2">
              <select
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                className="border rounded px-2 py-1 text-black bg-white"
              >
                <option value="">Choose a free slot</option>
                {free.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.lab} – {fmt(s.startTime)}
                  </option>
                ))}
              </select>
              <button
                onClick={() => reschedule(b.id)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
              >
                Save
              </button>
              <button
                onClick={() => setEditing(null)}
                className="border px-3 py-1 rounded"
              >
                Close
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(b.id)}
                className="border px-3 py-1 rounded hover:bg-gray-50"
              >
                Reschedule
              </button>
              <button
                onClick={() => cancel(b.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}