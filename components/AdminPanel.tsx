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

// ISO string -> value for <input type="datetime-local"> in local time
const toInput = (d: string) => {
  const x = new Date(d);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(
    x.getHours()
  )}:${p(x.getMinutes())}`;
};

export default function AdminPanel() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState({ lab: "", start: "", end: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [edit, setEdit] = useState({ lab: "", start: "", end: "" });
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
    const start = new Date(form.start);
    const end = new Date(form.end);
    if (isNaN(start.getTime()) || isNaN(end.getTime()))
      return setMsg("Invalid date");
    const res = await fetch("/api/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lab: form.lab,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Slot added" : data.error || "Failed");
    if (res.ok) setForm({ ...form, start: "", end: "" });
    load();
  }

  function startEdit(s: Slot) {
    setEditId(s.id);
    setEdit({ lab: s.lab, start: toInput(s.startTime), end: toInput(s.endTime) });
    setMsg("");
  }

  async function saveEdit(id: number) {
    const start = new Date(edit.start);
    const end = new Date(edit.end);
    if (!edit.lab || isNaN(start.getTime()) || isNaN(end.getTime()))
      return setMsg("Fill all fields with valid dates");
    const res = await fetch(`/api/slots/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lab: edit.lab,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Slot updated" : data.error || "Failed");
    if (res.ok) setEditId(null);
    load();
  }

  async function delSlot(id: number) {
    if (!confirm("Delete this slot (and its booking)?")) return;
    await fetch(`/api/slots/${id}`, { method: "DELETE" });
    setMsg("Slot deleted");
    load();
  }

  async function cancelBooking(id: number) {
    if (!confirm("Cancel this booking?")) return;
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    setMsg("Booking cancelled");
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
      </form>

      {msg && <p className="text-sm font-medium">{msg}</p>}

      <section>
        <h2 className="font-semibold mb-2">All slots ({slots.length})</h2>
        <div className="space-y-2">
          {slots.length === 0 && <p className="text-gray-500">No slots yet.</p>}
          {slots.map((s) =>
            editId === s.id ? (
              <div key={s.id} className={row}>
                <div className="flex flex-wrap gap-2">
                  <input
                    className={inp}
                    value={edit.lab}
                    onChange={(e) => setEdit({ ...edit, lab: e.target.value })}
                  />
                  <input
                    className={inp}
                    type="datetime-local"
                    value={edit.start}
                    onChange={(e) => setEdit({ ...edit, start: e.target.value })}
                  />
                  <input
                    className={inp}
                    type="datetime-local"
                    value={edit.end}
                    onChange={(e) => setEdit({ ...edit, end: e.target.value })}
                  />
                </div>
                <span className="flex gap-3">
                  <button
                    onClick={() => saveEdit(s.id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditId(null)}
                    className="border px-3 py-1 rounded"
                  >
                    Close
                  </button>
                </span>
              </div>
            ) : (
              <div key={s.id} className={row}>
                <span>
                  {s.lab} · {fmt(s.startTime)} → {fmt(s.endTime)} ·{" "}
                  <span className={s.booked ? "text-red-500" : "text-green-600"}>
                    {s.booked ? "Booked" : "Free"}
                  </span>
                </span>
                <span className="flex gap-3">
                  <button
                    onClick={() => startEdit(s)}
                    className="text-blue-600 underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => delSlot(s.id)}
                    className="text-red-600 underline"
                  >
                    Delete
                  </button>
                </span>
              </div>
            )
          )}
        </div>
      </section>

      <section>
        <h2 className="font-semibold mb-2">All bookings ({bookings.length})</h2>
        <div className="space-y-2">
          {bookings.length === 0 && (
            <p className="text-gray-500">No bookings yet.</p>
          )}
          {bookings.map((b) => (
            <div key={b.id} className={row}>
              <span>
                {b.slot.lab} · {fmt(b.slot.startTime)} · {b.user.name} (
                {b.user.email})
                {b.purpose ? ` · ${b.purpose}` : ""}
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