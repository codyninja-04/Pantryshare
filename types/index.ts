export type FoodCategory =
  | 'produce'
  | 'bakery'
  | 'pantry'
  | 'dairy'
  | 'cooked_meal'
  | 'frozen'
  | 'beverages'
  | 'other';

export type ListingStatus =
  | 'available'
  | 'claimed'
  | 'collected'
  | 'expired'
  | 'removed';

export type ReportReason =
  | 'spoiled'
  | 'spam'
  | 'inappropriate'
  | 'already_gone'
  | 'other';

// These data shapes double as Supabase Row types. They are declared as `type`
// aliases on purpose: an `interface` is not assignable to Record<string, unknown>,
// which the Supabase typed client requires, so using interfaces here quietly
// collapses every query result to `never`.
export type Listing = {
  id: string;
  posted_by: string;
  title: string;
  description: string | null;
  category: FoodCategory;
  quantity_label: string | null;
  photo_url: string | null;
  lat: number;
  lng: number;
  pickup_location_note: string | null;
  pickup_window_start: string | null;
  pickup_window_end: string | null;
  best_before: string | null;
  status: ListingStatus;
  claimed_by: string | null;
  claimed_at: string | null;
  created_at: string;
};

/** A listing with the distance from the current user filled in (km). */
export type ListingWithDistance = Listing & {
  distanceKm: number;
};

export type ListingMessage = {
  id: string;
  listing_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export type UserStats = {
  user_id: string;
  listings_posted: number;
  listings_claimed: number;
  reports_against: number;
  updated_at: string;
};

export interface Coordinates {
  lat: number;
  lng: number;
}

/** Shape the post form hands to the create-listing API. */
export interface NewListingInput {
  title: string;
  description?: string;
  category: FoodCategory;
  quantity_label?: string;
  photo_url?: string;
  lat: number;
  lng: number;
  pickup_location_note?: string;
  pickup_window_start?: string;
  pickup_window_end?: string;
  best_before?: string;
}
