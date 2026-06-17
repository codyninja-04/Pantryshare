import { freshnessFor, timeLeftLabel } from '@/lib/expiry';
import type { Listing } from '@/types';

const STYLES: Record<string, string> = {
  fresh: 'bg-green-100 text-green-700',
  soon: 'bg-amber-100 text-amber-700',
  expired: 'bg-red-100 text-red-700',
};

export function ExpiryBadge({
  listing,
}: {
  listing: Pick<Listing, 'pickup_window_start' | 'pickup_window_end'>;
}) {
  const freshness = freshnessFor(listing);
  const label = timeLeftLabel(listing.pickup_window_end);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-medium ${STYLES[freshness]}`}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      {label}
    </span>
  );
}
