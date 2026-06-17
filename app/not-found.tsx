import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="text-5xl" aria-hidden>
        🍃
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Nothing here</h1>
      <p className="max-w-xs text-sm text-slate-500">
        This listing may have been claimed, expired, or taken down. There is plenty
        more on the map.
      </p>
      <Link
        href="/map"
        className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white"
      >
        Back to the map
      </Link>
    </main>
  );
}
