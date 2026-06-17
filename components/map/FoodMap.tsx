'use client';

import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MAPBOX_TOKEN, MAP_STYLE, DEFAULT_ZOOM } from '@/lib/mapbox';
import { createPinElement } from './ListingPin';
import { popupHtml } from './ListingPopup';
import type { Coordinates, ListingWithDistance } from '@/types';

/**
 * The map itself. It owns the mapbox-gl instance and keeps markers in sync with
 * the listings array, adding and removing only what changed so realtime updates
 * stay smooth instead of redrawing the whole layer.
 */
export function FoodMap({
  center,
  listings,
  onMarkerClick,
}: {
  center: Coordinates;
  listings: ListingWithDistance[];
  onMarkerClick?: (listing: ListingWithDistance) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

  // Initialise the map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    if (!MAPBOX_TOKEN) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [center.lng, center.lat],
      zoom: DEFAULT_ZOOM,
      attributionControl: false,
    });
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-left');
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
    // center is intentionally only the initial value here, recentring is handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A soft dot for where the user is.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.easeTo({ center: [center.lng, center.lat], duration: 600 });

    const dot = document.createElement('div');
    dot.className = 'h-4 w-4 rounded-full bg-blue-500 ring-4 ring-blue-500/25';

    if (userMarkerRef.current) {
      userMarkerRef.current.setLngLat([center.lng, center.lat]);
    } else {
      userMarkerRef.current = new mapboxgl.Marker({ element: dot })
        .setLngLat([center.lng, center.lat])
        .addTo(map);
    }
  }, [center]);

  // Reconcile markers with the current listings.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const next = new Set(listings.map((l) => l.id));

    // Remove markers for listings that are gone.
    for (const [id, marker] of markersRef.current) {
      if (!next.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    }

    // Add markers for new listings.
    for (const listing of listings) {
      if (markersRef.current.has(listing.id)) continue;

      const popup = new mapboxgl.Popup({ offset: 18, closeButton: true }).setHTML(
        popupHtml(listing)
      );

      const el = createPinElement(listing, () => onMarkerClick?.(listing));
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([listing.lng, listing.lat])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.set(listing.id, marker);
    }
  }, [listings, onMarkerClick]);

  if (!MAPBOX_TOKEN) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 p-6 text-center text-sm text-slate-500">
        Add NEXT_PUBLIC_MAPBOX_TOKEN to your environment to load the map.
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" />;
}
