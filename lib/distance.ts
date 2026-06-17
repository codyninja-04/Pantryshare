import type { Coordinates } from '@/types';

/**
 * Great-circle distance between two points in kilometres.
 * We mainly let Postgres do distance filtering, but this is handy for sorting
 * realtime inserts and for rendering distance badges on the client.
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function distanceBetween(a: Coordinates, b: Coordinates): number {
  return haversineDistanceKm(a.lat, a.lng, b.lat, b.lng);
}

/** Turn a raw distance into something a person reads instantly. */
export function formatDistance(km: number): string {
  if (km < 1) {
    const metres = Math.round(km * 1000);
    // round to the nearest 10m so we never imply false precision
    const rounded = Math.max(10, Math.round(metres / 10) * 10);
    return `${rounded}m away`;
  }
  return `${km.toFixed(1)}km away`;
}
