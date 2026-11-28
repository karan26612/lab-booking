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
    if (!form.lab.trim() || !form.start || !form.end) return setMsg("Fill all fields");
    const start = new Date(form.start);
    const end = new Date(form.end);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return setMsg("Invalid date");
    const res = await fetch("/api/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lab: form.lab.trim(),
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
    if (!edit.lab.trim() || isNaN(start.getTime()) || isNaN(end.getTime()))
      return setMsg("Fill all fields with valid dates");
    const res = await fetch(`/api/slots/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lab: edit.lab.trim(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Slot updated" : data.error || "Failed");
    if (res.ok) setEditId(null);
    load();
  }

  async function delSlot(s: Slot) {
  const b = bookings.find(
    (x) =>
      x.slot.lab === s.lab &&
      new Date(x.slot.startTime).getTime() === new Date(s.startTime).getTime()
  );
  const question = b
    ? `This slot is booked by ${b.user.name} (${b.user.email}). Deleting it will also cancel that booking. Delete anyway?`
    : "Delete this slot?";
  if (!confirm(question)) return;
  const res = await fetch(`/api/slots/${s.id}`, { method: "DELETE" });
  const data = await res.json().catch(() => ({}));
  setMsg(res.ok ? "Slot deleted" : data.error || "Delete failed");
  load();
}

  async function cancelBooking(id: number) {
    if (!confirm("Cancel this booking?")) return;
    await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    setMsg("Booking cancelled");
    load();
  }

  const inp =
    "rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
  const card = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5";
  const row =
    "flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-black/5";

  const bookedCount = slots.filter((s) => s.booked).length;
  const stats = [
    { label: "Total slots", value: slots.length, color: "text-indigo-600" },
    { label: "Booked", value: bookedCount, color: "text-red-500" },
    { label: "Free", value: slots.length - bookedCount, color: "text-emerald-600" },
    { label: "Bookings", value: bookings.length, color: "text-violet-600" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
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

      <form onSubmit={addSlot} className={`${card} space-y-3`}>
        <h2 className="font-bold text-gray-900">➕ Add a slot</h2>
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
          <button className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white hover:opacity-90">
            Add slot
          </button>
        </div>
      </form>

      {msg && (
        <p className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 ring-1 ring-indigo-100">
          {msg}
        </p>
      )}

      <section>
        <h2 className="mb-3 font-bold text-gray-900">
          🔬 All slots <span className="text-gray-400">({slots.length})</span>
        </h2>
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
                <span className="flex gap-2">
                  <button
                    onClick={() => saveEdit(s.id)}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditId(null)}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm"
                  >
                    Close
                  </button>
                </span>
              </div>
            ) : (
              <div key={s.id} className={row}>
                <span className="text-sm text-gray-700">
                  <b>{s.lab}</b> · {fmt(s.startTime)} → {fmt(s.endTime)}{" "}
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      s.booked ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {s.booked ? "Booked" : "Free"}
                  </span>
                </span>
                <span className="flex gap-2">
                  <button
                    onClick={() => startEdit(s)}
                    className="rounded-lg bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => delSlot(s)}
                    className="rounded-lg bg-red-50 px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-100"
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
        <h2 className="mb-3 font-bold text-gray-900">
          📋 All bookings <span className="text-gray-400">({bookings.length})</span>
        </h2>
        <div className="space-y-2">
          {bookings.length === 0 && <p className="text-gray-500">No bookings yet.</p>}
          {bookings.map((b) => (
            <div key={b.id} className={row}>
              <span className="text-sm text-gray-700">
                <b>{b.slot.lab}</b> · {fmt(b.slot.startTime)} · {b.user.name} (
                {b.user.email}){b.purpose ? ` · ${b.purpose}` : ""}
              </span>
              <button
                onClick={() => cancelBooking(b.id)}
                className="rounded-lg bg-red-50 px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-100"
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