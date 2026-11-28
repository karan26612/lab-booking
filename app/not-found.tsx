import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="max-w-md space-y-4 rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-black/5">
        <p className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-6xl font-extrabold text-transparent">
          404
        </p>
        <h1 className="text-xl font-bold text-gray-900">Page not found</h1>
        <p className="text-sm text-gray-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}