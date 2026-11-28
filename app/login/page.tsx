"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100";

  return (
    <main className="min-h-screen grid md:grid-cols-2">
      {/* Brand panel */}
      <section className="hidden md:flex flex-col justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-12 text-white">
        <p className="text-xl font-bold tracking-wide">LabSlot</p>
        <h2 className="mt-10 text-4xl font-extrabold leading-tight">
          Book your lab time,
          <br />
          without the back-and-forth.
        </h2>
        <p className="mt-4 max-w-md text-indigo-100">
          See live availability, reserve a slot in seconds, and manage your
          bookings from one place.
        </p>
        <ul className="mt-8 space-y-3 text-indigo-50">
          <li>✅ Real-time slot availability</li>
          <li>✅ Instant double-booking protection</li>
          <li>✅ Reschedule or cancel anytime</li>
        </ul>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center p-6">
        <form
          onSubmit={submit}
          className="w-full max-w-md space-y-5 rounded-3xl bg-white p-8 shadow-xl ring-1 ring-black/5"
        >
          <div className="text-center">
            <p className="mb-2 text-lg font-bold text-indigo-600 md:hidden">LabSlot</p>
            <h1 className="text-2xl font-bold text-gray-900">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {mode === "login"
                ? "Log in to book and manage lab slots."
                : "Register to start booking lab slots."}
            </p>
          </div>

          {mode === "register" && (
            <input
              className={input}
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          )}
          <input
            className={input}
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className={input}
            type="password"
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 ring-1 ring-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>

          <p className="text-center text-sm text-gray-600">
            {mode === "login" ? "New here? " : "Already registered? "}
            <button
              type="button"
              className="font-semibold text-indigo-600 hover:underline"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "Create an account" : "Log in"}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}