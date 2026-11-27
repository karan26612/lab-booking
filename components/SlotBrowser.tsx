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

// Always returns YYYY-MM-DD in the user's local time zone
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
  const [msg, setMsg] = useState("");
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

  async function book(slotId: number) {
    setMsg("");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId, purpose }),
    });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Booked successfully!" : data.error || "Failed");
    load();
  }

  return (
    <section className="mt-6 space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border rounded px-3 py-2 text-black bg-white"
        />
        <input
          placeholder="Purpose (optional)"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="border rounded px-3 py-2 text-black bg-white flex-1 min-w-48"
        />
      </div>

      {msg && <p className="text-sm font-medium">{msg}</p>}

      {!date ? (
        <p className="text-gray-500">Pick a date to see slots.</p>
      ) : loading ? (
        <p>Loading slots...</p>
      ) : slots.length === 0 ? (
        <p className="text-gray-500">No slots on this date.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {slots.map((s) => (
            <div key={s.id} className="bg-white border rounded-lg p-4 space-y-2 shadow-sm">
              <p className="font-semibold">{s.lab}</p>
              <p className="text-sm">
                {t(s.startTime)} – {t(s.endTime)}
              </p>
              {s.mine ? (
                <p className="text-green-600 text-sm">Booked by you</p>
              ) : s.booked ? (
                <p className="text-red-500 text-sm">Booked</p>
              ) : (
                <button
                  onClick={() => book(s.id)}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Book
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}