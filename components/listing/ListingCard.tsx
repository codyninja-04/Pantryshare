import Link from 'next/link';
import { categoryMeta } from '@/lib/categories';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { DistanceBadge } from '@/components/ui/DistanceBadge';
import { ExpiryBadge } from './ExpiryBadge';
import type { Listing, ListingWithDistance } from '@/types';

export function ListingCard({ listing }: { listing: Listing | ListingWithDistance }) {
  const meta = categoryMeta(listing.category);
  const hasDistance = 'distanceKm' in listing;

  return (
    <Link
      href={`/listing/${listing.id}`}
      className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 transition hover:ring-green-300"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
        {listing.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={listing.photo_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-2xl"
            style={{ backgroundColor: meta.tint }}
          >
            {meta.emoji}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-slate-900">{listing.title}</h3>
        {listing.quantity_label && (
          <p className="truncate text-xs text-slate-500">{listing.quantity_label}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <CategoryBadge category={listing.category} size="sm" />
          {hasDistance && <DistanceBadge km={(listing as ListingWithDistance).distanceKm} />}
          <ExpiryBadge listing={listing} />
        </div>
      </div>
    </Link>
  );
}
