'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Claims a listing. The conflict-safe update lives server-side, so all this
 * needs to do is fire the request and react to a 409 cleanly when someone else
 * got there a half-second sooner.
 */
export function ClaimButton({
  listingId,
  isLoggedIn,
}: {
  listingId: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClaim() {
    if (!isLoggedIn) {
      router.push(`/login?next=/listing/${listingId}`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/listings/${listingId}/claim`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Could not claim this.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not claim this.');
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClaim}
        disabled={loading}
        className="w-full rounded-full bg-green-600 py-3 text-base font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
      >
        {loading ? 'Claiming…' : 'Claim this'}
      </button>
      {error && (
        <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-center text-sm text-amber-700">
          {error}
        </p>
      )}
    </div>
  );
}
