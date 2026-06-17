'use client';

import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CENTER } from '@/lib/mapbox';
import type { Coordinates } from '@/types';

type LocationStatus = 'idle' | 'locating' | 'granted' | 'denied' | 'manual';

interface UseLocation {
  coords: Coordinates;
  status: LocationStatus;
  /** True until we have either a real fix or a deliberate manual choice. */
  isResolving: boolean;
  requestLocation: () => void;
  setManualLocation: (coords: Coordinates) => void;
}

/**
 * Browser geolocation with a graceful fallback. If permission is denied we keep
 * a sensible default centre and let the caller offer a manual postal code search
 * instead of blocking the map entirely.
 */
export function useLocation(): UseLocation {
  const [coords, setCoords] = useState<Coordinates>(DEFAULT_CENTER);
  const [status, setStatus] = useState<LocationStatus>('idle');

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('denied');
      return;
    }

    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus('granted');
      },
      () => {
        setStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const setManualLocation = useCallback((next: Coordinates) => {
    setCoords(next);
    setStatus('manual');
  }, []);

  // Try once on mount. The browser handles remembering a previous grant.
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return {
    coords,
    status,
    isResolving: status === 'idle' || status === 'locating',
    requestLocation,
    setManualLocation,
  };
}
