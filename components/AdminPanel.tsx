"use client";
import { useCallback, useEffect, useState } from "react";

type Slot = {
  id: number;
  lab: string;
  startTime: string;
  endTime: string;
  booked: boolean;
};
type Booking = {
  id: number;
  slot: { lab: string; startTime: string };
  user: { name: string; email: string };
  purpose: string | null;
};

const fmt = (d: string) =>
  new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export default function AdminPanel() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState({ lab: "", start: "", end: "" });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const from = new Date(2000, 0, 1).toISOString();
    const to = new Date(2100, 0, 1).toISOString();
    const [s, b] = await Promise.all([
      fetch(`/api/slots?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
      fetch("/api/bookings"),
    ]);
    if (s.ok) setSlots(await s.json());
    if (b.ok) setBookings(await b.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!form.lab || !form.start || !form.end) return setMsg("Fill all fields");
    const res = await fetch("/api/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lab: form.lab,
        startTime: new Date(form.start).toISOString(),
        endTime: new Date(form.end).toISOString(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Slot added" : data.error || "Failed");
    if (res.ok) setForm({ ...form, start: "", end: "" });
    load();
  }

  async function delSlot(id: number) {
    if (!confirm("Delete this slot (and its booking)?")) return;
    await fetch(`/api/slots/${id}`, { method: "DELETE" });
    load();
  }

  async function cancelBooking(id: number) {
    if (!confirm("Cancel this booking?")) return;
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    load();
  }

  const inp = "border rounded px-3 py-2 text-black bg-white";
  const row =
    "bg-white border rounded p-3 flex flex-wrap items-center justify-between gap-2 shadow-sm";

  return (
    <div className="mt-6 space-y-8">
      <form
        onSubmit={addSlot}
        className="bg-white border rounded-lg p-4 space-y-3 shadow-sm"
      >
        <h2 className="font-semibold">Add a slot</h2>
        <div className="flex flex-wrap gap-3">
          <input
            className={inp}
            placeholder="Lab name"
            value={form.lab}
            onChange={(e) => setForm({ ...form, lab: e.target.value })}
          />
          <input
            className={inp}
            type="datetime-local"
            value={form.start}
            onChange={(e) => setForm({ ...form, start: e.target.value })}
          />
          <input
            className={inp}
            type="datetime-local"
            value={form.end}
            onChange={(e) => setForm({ ...form, end: e.target.value })}
          />
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
            Add
          </button>
        </div>
        {msg && <p className="text-sm font-medium">{msg}</p>}
      </form>

      <section>
        <h2 className="font-semibold mb-2">All slots ({slots.length})</h2>
        <div className="space-y-2">
          {slots.map((s) => (
            <div key={s.id} className={row}>
              <span>
                {s.lab} · {fmt(s.startTime)} → {fmt(s.endTime)} ·{" "}
                <span className={s.booked ? "text-red-500" : "text-green-600"}>
                  {s.booked ? "Booked" : "Free"}
                </span>
              </span>
              <button
                onClick={() => delSlot(s.id)}
                className="text-red-600 underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-semibold mb-2">All bookings ({bookings.length})</h2>
        <div className="space-y-2">
          {bookings.map((b) => (
            <div key={b.id} className={row}>
              <span>
                {b.slot.lab} · {fmt(b.slot.startTime)} · {b.user.name} (
                {b.user.email})
              </span>
              <button
                onClick={() => cancelBooking(b.id)}
                className="text-red-600 underline"
              >
                Cancel
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}