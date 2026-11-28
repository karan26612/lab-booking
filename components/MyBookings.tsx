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

  const input =
    "rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
  const primary =
    "rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90";
  const ghost =
    "rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50";

  if (loading) return <p className="text-gray-500">Loading...</p>;

  const now = new Date();
  const completed = bookings.filter((b) => new Date(b.slot.endTime) < now).length;
  const upcoming = bookings.length - completed;

  const stats = [
    { label: "Upcoming", value: upcoming, color: "text-green-600" },
    { label: "Completed", value: completed, color: "text-gray-500" },
    { label: "Total", value: bookings.length, color: "text-indigo-600" },
  ];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-black/5"
          >
            <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {msg && (
        <p className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 ring-1 ring-indigo-100">
          {msg}
        </p>
      )}

      {bookings.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-white/60 p-10 text-center text-gray-500">
          <p className="text-3xl">🗓️</p>
          <p className="mt-2 font-medium">No bookings yet</p>
          <p className="text-sm">Go to &quot;Book a Slot&quot; to make your first one.</p>
        </div>
      )}

      {bookings.map((b) => {
        const past = new Date(b.slot.endTime) < now;
        const isEditing = editing?.id === b.id;
        return (
          <div
            key={b.id}
            className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-gray-900">🔬 {b.slot.lab}</p>
                <p className="text-sm text-gray-600">
                  🕒 {fmt(b.slot.startTime)} → {fmt(b.slot.endTime)}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  past ? "bg-gray-100 text-gray-500" : "bg-green-100 text-green-700"
                }`}
              >
                {past ? "Completed" : "Upcoming"}
              </span>
            </div>
            {b.purpose && (
              <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
                📝 {b.purpose}
              </p>
            )}

            {past ? null : isEditing && editing?.mode === "slot" ? (
              <div className="flex flex-wrap gap-2">
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className={input}
                >
                  <option value="">Choose a free slot</option>
                  {free.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.lab} – {fmt(s.startTime)}
                    </option>
                  ))}
                </select>
                <button onClick={() => reschedule(b.id)} className={primary}>Save</button>
                <button onClick={close} className={ghost}>Close</button>
              </div>
            ) : isEditing && editing?.mode === "purpose" ? (
              <div className="flex flex-wrap gap-2">
                <input
                  value={newPurpose}
                  maxLength={200}
                  onChange={(e) => setNewPurpose(e.target.value)}
                  placeholder="Purpose"
                  className={input}
                />
                <button onClick={() => savePurpose(b.id)} className={primary}>Save</button>
                <button onClick={close} className={ghost}>Close</button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setEditing({ id: b.id, mode: "slot" })} className={ghost}>
                  Reschedule
                </button>
                <button
                  onClick={() => {
                    setNewPurpose(b.purpose ?? "");
                    setEditing({ id: b.id, mode: "purpose" });
                  }}
                  className={ghost}
                >
                  Edit purpose
                </button>
                <button
                  onClick={() => cancel(b.id)}
                  className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-600 ring-1 ring-red-100 hover:bg-red-100"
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