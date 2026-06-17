'use client';

import Link from 'next/link';
import { useMyListings } from '@/hooks/useMyListings';
import { ListingCard } from '@/components/listing/ListingCard';

export function ClaimedList() {
  const { listings, loading } = useMyListings('claimed');

  if (loading) {
    return <p className="py-10 text-center text-sm text-slate-400">Loading…</p>;
  }

  if (listings.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-slate-500">Nothing claimed yet.</p>
        <Link
          href="/map"
          className="mt-3 inline-block rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white"
        >
          See what is near you
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
