import type { FoodCategory, Listing } from '@/types';

interface CategoryDefault {
  maxHoursToPickup: number;
  label: string;
}

// Different food keeps for wildly different windows. These drive the suggested
// pickup window and the colour of the freshness badge. They are suggestions,
// never hard rules, the poster can always override.
export const CATEGORY_DEFAULTS: Record<FoodCategory, CategoryDefault> = {
  cooked_meal: { maxHoursToPickup: 4, label: 'Pick up within a few hours' },
  produce: { maxHoursToPickup: 48, label: 'Best picked up within 2 days' },
  bakery: { maxHoursToPickup: 24, label: 'Best picked up within a day' },
  dairy: { maxHoursToPickup: 24, label: 'Best picked up within a day' },
  frozen: { maxHoursToPickup: 72, label: 'Pick up within 3 days, keep frozen' },
  pantry: { maxHoursToPickup: 720, label: 'No rush, shelf stable' },
  beverages: { maxHoursToPickup: 720, label: 'No rush, shelf stable' },
  other: { maxHoursToPickup: 48, label: 'Best picked up soon' },
};

/** Suggested pickup window for a category, starting now. */
export function suggestedPickupWindow(category: FoodCategory): {
  start: Date;
  end: Date;
} {
  const start = new Date();
  const end = new Date(start.getTime() + CATEGORY_DEFAULTS[category].maxHoursToPickup * 3600 * 1000);
  return { start, end };
}

export type Freshness = 'fresh' | 'soon' | 'expired';

/**
 * Where a listing sits in its pickup window.
 *  - more than a quarter of the window left  -> fresh   (green)
 *  - inside the last quarter                  -> soon    (amber)
 *  - past the end                             -> expired (red)
 */
export function freshnessFor(listing: Pick<Listing, 'pickup_window_start' | 'pickup_window_end'>): Freshness {
  const { pickup_window_start, pickup_window_end } = listing;
  if (!pickup_window_end) return 'fresh';

  const now = Date.now();
  const end = new Date(pickup_window_end).getTime();
  if (now >= end) return 'expired';

  const start = pickup_window_start ? new Date(pickup_window_start).getTime() : now;
  const total = Math.max(end - start, 1);
  const remaining = end - now;

  return remaining / total <= 0.25 ? 'soon' : 'fresh';
}

/** Human friendly countdown like "2h left" or "tomorrow". */
export function timeLeftLabel(pickupWindowEnd: string | null): string {
  if (!pickupWindowEnd) return 'No set window';

  const ms = new Date(pickupWindowEnd).getTime() - Date.now();
  if (ms <= 0) return 'Window passed';

  const hours = ms / (1000 * 60 * 60);
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m left`;
  if (hours < 24) return `${Math.round(hours)}h left`;

  const days = Math.round(hours / 24);
  return days === 1 ? 'about a day left' : `about ${days} days left`;
}
