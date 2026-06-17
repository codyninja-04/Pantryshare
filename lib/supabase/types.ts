// This file is normally generated with:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
//
// A hand-written version is committed so the typed client compiles before you
// have run the generator. Regenerate it after any schema change.

import type { Listing, ListingMessage, UserStats, ReportReason } from '@/types';

type Insertable<T, Optional extends keyof T> = Omit<T, Optional> &
  Partial<Pick<T, Optional>>;

export interface Database {
  public: {
    Tables: {
      listings: {
        Row: Listing;
        Insert: Insertable<
          Listing,
          | 'id'
          | 'created_at'
          | 'description'
          | 'quantity_label'
          | 'photo_url'
          | 'pickup_location_note'
          | 'pickup_window_start'
          | 'pickup_window_end'
          | 'best_before'
          | 'status'
          | 'claimed_by'
          | 'claimed_at'
        >;
        Update: Partial<Listing>;
        Relationships: [];
      };
      listing_reports: {
        Row: {
          id: string;
          listing_id: string;
          reported_by: string;
          reason: ReportReason;
          note: string | null;
          reported_at: string;
        };
        Insert: {
          listing_id: string;
          reported_by: string;
          reason: ReportReason;
          note?: string | null;
        };
        Update: Partial<{
          reason: ReportReason;
          note: string | null;
        }>;
        Relationships: [];
      };
      listing_messages: {
        Row: ListingMessage;
        Insert: Insertable<ListingMessage, 'id' | 'created_at'>;
        Update: Partial<ListingMessage>;
        Relationships: [];
      };
      user_stats: {
        Row: UserStats;
        Insert: Insertable<UserStats, 'updated_at'> & {
          listings_posted?: number;
          listings_claimed?: number;
          reports_against?: number;
        };
        Update: Partial<UserStats>;
        Relationships: [];
      };
    };
    Views: {
      active_listings: {
        Row: Listing;
        Relationships: [];
      };
    };
    Functions: {
      nearby_listings: {
        Args: { user_lat: number; user_lng: number; radius_km?: number };
        Returns: Listing[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
