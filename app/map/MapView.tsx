'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { FoodMap } from '@/components/map/FoodMap';
import { MapFilters } from '@/components/map/MapFilters';
import { NearMeButton } from '@/components/map/NearMeButton';
import { EmptyMapState } from '@/components/ui/EmptyMapState';
import { BottomNav } from '@/components/ui/BottomNav';
import { useLocation } from '@/hooks/useLocation';
import { useNearbyListings } from '@/hooks/useNearbyListings';
import { geocode } from '@/lib/mapbox';
import type { FoodCategory } from '@/types';

export function MapView() {
  const { coords, status, requestLocation, setManualLocation } = useLocation();
  const [radiusKm, setRadiusKm] = useState(2);
  const [selected, setSelected] = useState<FoodCategory[]>([]);
  const [areaQuery, setAreaQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const { listings, loading } = useNearbyListings({
    center: coords,
    radiusKm,
    categories: selected,
  });

  const toggleCategory = useCallback((category: FoodCategory) => {
    setSelected((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  }, []);

  async function handleAreaSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!areaQuery.trim()) return;
    setSearching(true);
    const found = await geocode(areaQuery);
    if (found) setManualLocation(found);
    setSearching(false);
  }

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      {/* Map fills the screen, everything else floats over it. */}
      <div className="absolute inset-0">
        <FoodMap center={coords} listings={listings} />
      </div>

      {/* Top: filters, and a fallback area search if location was denied. */}
      <div className="absolute inset-x-0 top-0 z-20 space-y-2 p-3">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-green-700 shadow-md ring-1 ring-slate-200"
          >
            PantryShare
          </Link>
          {status === 'denied' && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
              Location off
            </span>
          )}
        </div>

        {status === 'denied' && (
          <form onSubmit={handleAreaSearch} className="flex gap-2">
            <input
              value={areaQuery}
              onChange={(e) => setAreaQuery(e.target.value)}
              placeholder="Search a postal code or area"
              className="flex-1 rounded-full border border-slate-200 bg-white/95 px-4 py-2 text-sm shadow-md outline-none focus:border-green-500"
            />
            <button
              type="submit"
              disabled={searching}
              className="rounded-full bg-green-600 px-4 text-sm font-semibold text-white shadow-md disabled:opacity-60"
            >
              {searching ? '…' : 'Go'}
            </button>
          </form>
        )}

        <MapFilters
          selected={selected}
          onToggleCategory={toggleCategory}
          radiusKm={radiusKm}
          onRadiusChange={setRadiusKm}
        />
      </div>

      {/* Recentre button, sits above the bottom nav. */}
      <div className="absolute bottom-20 right-3 z-20">
        <NearMeButton onClick={requestLocation} locating={status === 'locating'} />
      </div>

      {!loading && listings.length === 0 && <EmptyMapState radiusKm={radiusKm} />}

      <BottomNav />
    </main>
  );
}
