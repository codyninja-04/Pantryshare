import Link from 'next/link';
import { categoryMeta } from '@/lib/categories';
import { MAPBOX_TOKEN } from '@/lib/mapbox';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { ExpiryBadge } from './ExpiryBadge';
import { ClaimButton } from './ClaimButton';
import { ClaimConfirmation } from './ClaimConfirmation';
import { ReportButton } from './ReportButton';
import type { Listing } from '@/types';

function staticMapUrl(lat: number, lng: number): string {
  // A small non-interactive map showing roughly where pickup is.
  return (
    `https://api.mapbox.com/styles/v1/mapbox/light-v11/static/` +
    `pin-l+16a34a(${lng},${lat})/${lng},${lat},14,0/600x240@2x` +
    `?access_token=${MAPBOX_TOKEN}`
  );
}

/**
 * Full listing page content. Decides which action to show based on status and
 * who is looking: a claim button for an available listing, the pickup details
 * and message thread for whoever is involved, or a plain note once it is gone.
 */
export function ListingDetail({
  listing,
  currentUserId,
}: {
  listing: Listing;
  currentUserId: string | null;
}) {
  const meta = categoryMeta(listing.category);
  const isPoster = currentUserId === listing.posted_by;
  const isClaimer = currentUserId === listing.claimed_by;
  const available = listing.status === 'available';

  return (
    <div className="mx-auto max-w-xl px-4 pb-24">
      <div className="-mx-4 overflow-hidden">
        {listing.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={listing.photo_url} alt="" className="h-64 w-full object-cover" />
        ) : (
          <div
            className="flex h-64 w-full items-center justify-center text-6xl"
            style={{ backgroundColor: meta.tint }}
          >
            {meta.emoji}
          </div>
        )}
      </div>

      <div className="pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={listing.category} />
          <ExpiryBadge listing={listing} />
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">{listing.title}</h1>
        {listing.quantity_label && (
          <p className="mt-0.5 text-slate-500">{listing.quantity_label}</p>
        )}
        {listing.description && (
          <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
            {listing.description}
          </p>
        )}

        <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Pickup spot
          </p>
          <p className="mt-0.5 text-sm font-medium text-slate-800">
            {listing.pickup_location_note ?? 'See the pin below.'}
          </p>
        </div>

        {MAPBOX_TOKEN && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={staticMapUrl(listing.lat, listing.lng)}
            alt="Map showing the pickup area"
            className="mt-3 h-40 w-full rounded-2xl object-cover ring-1 ring-slate-200"
          />
        )}

        <div className="mt-6">
          {available && !isPoster && (
            <ClaimButton listingId={listing.id} isLoggedIn={!!currentUserId} />
          )}

          {available && isPoster && (
            <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
              This is your listing. It will show on the map until someone claims it.
            </p>
          )}

          {!available && (isPoster || isClaimer) && currentUserId && (
            <ClaimConfirmation listing={listing} currentUserId={currentUserId} />
          )}

          {!available && !isPoster && !isClaimer && (
            <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
              This one has already been claimed. Plenty more on the{' '}
              <Link href="/map" className="font-medium text-green-600">
                map
              </Link>
              .
            </p>
          )}
        </div>

        <div className="mt-6">
          <ReportButton listingId={listing.id} />
        </div>
      </div>
    </div>
  );
}
