'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { haversineDistanceKm } from '@/lib/distance';
import type { Coordinates, FoodCategory, Listing, ListingWithDistance } from '@/types';

interface UseNearbyListings {
  listings: ListingWithDistance[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

interface Options {
  center: Coordinates;
  radiusKm: number;
  categories?: FoodCategory[]; // empty or undefined means all
}

/**
 * Fetches listings near the user and keeps the map live. New posts appear and
 * claimed posts vanish within a couple of seconds, without a refresh, by
 * subscribing to changes on the listings table.
 */
export function useNearbyListings({ center, radiusKm, categories }: Options): UseNearbyListings {
  const supabase = useMemo(() => createClient(), []);
  const [listings, setListings] = useState<ListingWithDistance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Keep the latest center/radius in refs so the realtime handler always reads
  // current values without forcing the subscription to tear down and rebuild.
  const centerRef = useRef(center);
  const radiusRef = useRef(radiusKm);
  centerRef.current = center;
  radiusRef.current = radiusKm;

  const withDistance = useCallback((row: Listing): ListingWithDistance => {
    const { lat, lng } = centerRef.current;
    return { ...row, distanceKm: haversineDistanceKm(lat, lng, row.lat, row.lng) };
  }, []);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: rpcError } = await supabase.rpc('nearby_listings', {
      user_lat: center.lat,
      user_lng: center.lng,
      radius_km: radiusKm,
    });

    if (rpcError) {
      setError(rpcError.message);
      setLoading(false);
      return;
    }

    setListings((data ?? []).map(withDistance));
    setLoading(false);
  }, [supabase, center.lat, center.lng, radiusKm, withDistance]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  // Live updates. We compute distance client-side so realtime inserts slot into
  // the list in the right order, and drop anything that leaves the radius or
  // stops being available.
  useEffect(() => {
    const channel = supabase
      .channel('listings-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'listings' },
        (payload) => {
          const row = payload.new as Listing;
          if (row.status !== 'available') return;

          const d = haversineDistanceKm(
            centerRef.current.lat,
            centerRef.current.lng,
            row.lat,
            row.lng
          );
          if (d > radiusRef.current) return;

          setListings((prev) =>
            prev.some((l) => l.id === row.id)
              ? prev
              : [...prev, { ...row, distanceKm: d }].sort((a, b) => a.distanceKm - b.distanceKm)
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'listings' },
        (payload) => {
          const row = payload.new as Listing;
          // Anything no longer available drops off the live map for everyone.
          if (row.status !== 'available') {
            setListings((prev) => prev.filter((l) => l.id !== row.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Category filtering is cheap, do it client-side so toggling filters is instant.
  const filtered = useMemo(() => {
    if (!categories || categories.length === 0) return listings;
    const set = new Set(categories);
    return listings.filter((l) => set.has(l.category));
  }, [listings, categories]);

  return { listings: filtered, loading, error, refresh: fetchListings };
}
