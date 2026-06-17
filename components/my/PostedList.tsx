'use client';

import Link from 'next/link';
import { useMyListings } from '@/hooks/useMyListings';
import { ListingCard } from '@/components/listing/ListingCard';

const STATUS_LABELS: Record<string, string> = {
  available: 'Live on the map',
  claimed: 'Claimed, arranging pickup',
  collected: 'Collected',
  expired: 'Expired',
  removed: 'Removed',
};

export function PostedList() {
  const { listings, loading } = useMyListings('posted');

  if (loading) {
    return <p className="py-10 text-center text-sm text-slate-400">Loading…</p>;
  }

  if (listings.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-slate-500">You have not posted anything yet.</p>
        <Link
          href="/post/new"
          className="mt-3 inline-block rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Share some food
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => (
        <div key={listing.id}>
          <p className="mb-1 text-xs font-medium text-slate-400">
            {STATUS_LABELS[listing.status] ?? listing.status}
          </p>
          <ListingCard listing={listing} />
        </div>
      ))}
    </div>
  );
}
