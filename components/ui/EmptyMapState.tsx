import Link from 'next/link';

export function EmptyMapState({ radiusKm }: { radiusKm: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-center px-4">
      <div className="pointer-events-auto max-w-sm rounded-2xl bg-white/95 p-5 text-center shadow-lg ring-1 ring-slate-200 backdrop-blur">
        <div className="mb-2 text-3xl" aria-hidden>
          🌱
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          Nothing within {radiusKm}km right now
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Try widening the distance, or be the first to put something on the map
          for your neighbours.
        </p>
        <Link
          href="/post/new"
          className="mt-3 inline-block rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Share some food
        </Link>
      </div>
    </div>
  );
}
