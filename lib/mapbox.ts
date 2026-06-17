import type { Coordinates } from '@/types';

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? '';

// A clean, low-clutter light style keeps the food pins the star of the show.
export const MAP_STYLE = 'mapbox://styles/mapbox/light-v11';

// Singapore as a sensible default centre before we know where the user is.
export const DEFAULT_CENTER: Coordinates = { lat: 1.3521, lng: 103.8198 };
export const DEFAULT_ZOOM = 13;

/**
 * Geocode a free-text place or a Singapore postal code into coordinates.
 * Used as the fallback when a user denies geolocation permission.
 */
export async function geocode(query: string): Promise<Coordinates | null> {
  if (!MAPBOX_TOKEN || !query.trim()) return null;

  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json` +
    `?access_token=${MAPBOX_TOKEN}&country=SG&limit=1`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const feature = data.features?.[0];
    if (!feature?.center) return null;
    const [lng, lat] = feature.center;
    return { lat, lng };
  } catch {
    return null;
  }
}
