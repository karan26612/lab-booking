"use client";
import { useCallback, useEffect, useState } from "react";

type Slot = {
  id: number;
  lab: string;
  startTime: string;
  endTime: string;
  booked: boolean;
  mine: boolean;
};

const t = (d: string) =>
  new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function todayString() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function SlotBrowser() {
  const [date, setDate] = useState(todayString());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [purpose, setPurpose] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!date) {
      setSlots([]);
      setLoading(false);
      return;
    }
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(`${date}T23:59:59.999`);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setSlots([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/slots?from=${encodeURIComponent(start.toISOString())}&to=${encodeURIComponent(end.toISOString())}`
      );
      setSlots(res.ok ? await res.json() : []);
    } catch {
      setSlots([]);
    }
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
  if (!msg) return;
  const timer = setTimeout(() => setMsg(null), 4000);
  return () => clearTimeout(timer);
}, [msg]);

  async function book(slotId: number) {
    setMsg(null);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId, purpose }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg({
      ok: res.ok,
      text: res.ok ? "Booked successfully!" : data.error || "Failed",
    });
    load();
  }

  const input =
    "rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setMsg(null);
            }}
          className={input}
        />
        <input
          placeholder="Purpose (optional)"
          maxLength={200}
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className={`${input} min-w-48 flex-1`}
        />
      </div>

      {msg && slots.length > 0 &&(
        <p
          className={`rounded-xl px-4 py-2 text-sm font-medium ring-1 ${
            msg.ok
              ? "bg-green-50 text-green-700 ring-green-100"
              : "bg-red-50 text-red-600 ring-red-100"
          }`}
        >
          {msg.text}
        </p>
      )}

      {!date ? (
        <p className="text-gray-500">Pick a date to see slots.</p>
      ) : loading ? (
        <p className="text-gray-500">Loading slots...</p>
      ) : slots.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-white/60 p-10 text-center text-gray-500">
          <p className="text-3xl">📭</p>
          <p className="mt-2 font-medium">No slots on this date</p>
          <p className="text-sm">Try another date or ask the admin to add slots.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {slots.map((s) => {
            const started = new Date(s.startTime) <= new Date();
            return (
              <div
                key={s.id}
                className={`space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md ${
                  started && !s.mine ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-gray-900">🔬 {s.lab}</p>
                  {s.mine ? (
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                      Yours
                    </span>
                  ) : s.booked ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-600">
                      Booked
                    </span>
                  ) : started ? (
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-500">
                      Closed
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      Available
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  🕒 {t(s.startTime)} – {t(s.endTime)}
                </p>
                {!s.booked && !s.mine && !started && (
                  <button
                    onClick={() => book(s.id)}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2 text-sm font-semibold text-white shadow shadow-indigo-200 transition hover:opacity-90"
                  >
                    Book this slot
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}