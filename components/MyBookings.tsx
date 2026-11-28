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
  const [editing, setEditing] = useState<{ id: number; mode: "slot" | "purpose" } | null>(null);
  const [newSlot, setNewSlot] = useState("");
  const [newPurpose, setNewPurpose] = useState("");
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

  function close() {
    setEditing(null);
    setNewSlot("");
    setNewPurpose("");
  }

  async function cancel(id: number) {
    if (!confirm("Cancel this booking?")) return;
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    setMsg("Booking cancelled");
    load();
  }

  async function reschedule(id: number) {
    if (!newSlot) return setMsg("Choose a free slot first");
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: Number(newSlot) }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Booking rescheduled" : data.error || "Failed");
    close();
    load();
  }

  async function savePurpose(id: number) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose: newPurpose }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Purpose updated" : data.error || "Failed");
    close();
    load();
  }

  if (loading) return <p className="mt-6">Loading...</p>;
  if (bookings.length === 0)
    return (
      <p className="mt-6 text-gray-500">
        No bookings yet. Go to &quot;Book a Slot&quot; to make one.
      </p>
    );

  return (
    <section className="mt-6 space-y-3">
      {msg && <p className="text-sm font-medium">{msg}</p>}
      {bookings.map((b) => {
        const past = new Date(b.slot.endTime) < new Date();
        const isEditing = editing?.id === b.id;
        return (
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

            {past ? (
              <p className="text-sm text-gray-500">Completed</p>
            ) : isEditing && editing?.mode === "slot" ? (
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
                <button onClick={close} className="border px-3 py-1 rounded">
                  Close
                </button>
              </div>
            ) : isEditing && editing?.mode === "purpose" ? (
              <div className="flex flex-wrap gap-2">
                <input
                  value={newPurpose}
                  onChange={(e) => setNewPurpose(e.target.value)}
                  placeholder="Purpose"
                  className="border rounded px-2 py-1 text-black bg-white"
                />
                <button
                  onClick={() => savePurpose(b.id)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                >
                  Save
                </button>
                <button onClick={close} className="border px-3 py-1 rounded">
                  Close
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setEditing({ id: b.id, mode: "slot" })}
                  className="border px-3 py-1 rounded hover:bg-gray-50"
                >
                  Reschedule
                </button>
                <button
                  onClick={() => {
                    setNewPurpose(b.purpose ?? "");
                    setEditing({ id: b.id, mode: "purpose" });
                  }}
                  className="border px-3 py-1 rounded hover:bg-gray-50"
                >
                  Edit purpose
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
        );
      })}
    </section>
  );
}