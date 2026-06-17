import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-dvh bg-gradient-to-b from-green-50 to-white">
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-6">
        <header className="flex items-center justify-between py-6">
          <span className="text-lg font-bold text-green-700">PantryShare</span>
          <Link href="/login" className="text-sm font-medium text-slate-500 hover:text-slate-700">
            Log in
          </Link>
        </header>

        <section className="flex flex-1 flex-col justify-center py-10">
          <div className="text-5xl" aria-hidden>
            🍞🥦🍲
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-tight text-slate-900">
            Spare food, on a map, near you.
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Bought too much? Moving out? Heading overseas? Pin your extra food and
            someone nearby picks it up. No charity forms, no fixed hours, no fuss.
            Just neighbours keeping good food out of the bin.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/map"
              className="rounded-full bg-green-600 px-6 py-3 text-center text-base font-semibold text-white transition hover:bg-green-700"
            >
              See food near me
            </Link>
            <Link
              href="/post/new"
              className="rounded-full bg-white px-6 py-3 text-center text-base font-semibold text-green-700 ring-1 ring-green-200 transition hover:ring-green-300"
            >
              Share some food
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-3 gap-3 pb-10 text-center">
          {[
            { step: '1', title: 'Post', body: 'Snap a photo, drop a pin.' },
            { step: '2', title: 'Claim', body: 'Someone nearby grabs it.' },
            { step: '3', title: 'Pick up', body: 'Meet at a public spot.' },
          ].map((s) => (
            <div key={s.step} className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
                {s.step}
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-800">{s.title}</p>
              <p className="text-xs text-slate-500">{s.body}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
