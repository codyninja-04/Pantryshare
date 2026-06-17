'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { CATEGORIES, CATEGORY_ORDER } from '@/lib/categories';
import { CATEGORY_DEFAULTS, suggestedPickupWindow } from '@/lib/expiry';
import { MAPBOX_TOKEN, MAP_STYLE } from '@/lib/mapbox';
import { useLocation } from '@/hooks/useLocation';
import { PhotoUploader } from './PhotoUploader';
import type { Coordinates, FoodCategory } from '@/types';

// datetime-local wants "YYYY-MM-DDTHH:mm" in local time.
function toLocalInput(date: Date): string {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function PostForm() {
  const router = useRouter();
  const { coords } = useLocation();

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FoodCategory>('produce');
  const [quantity, setQuantity] = useState('');
  const [pickupNote, setPickupNote] = useState('');
  const [pin, setPin] = useState<Coordinates | null>(null);

  const initialWindow = suggestedPickupWindow('produce');
  const [windowStart, setWindowStart] = useState(toLocalInput(initialWindow.start));
  const [windowEnd, setWindowEnd] = useState(toLocalInput(initialWindow.end));
  const [windowTouched, setWindowTouched] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  // Pin defaults to the user's location once we have it.
  useEffect(() => {
    if (!pin) setPin(coords);
  }, [coords, pin]);

  // Picking the exact spot. Drag the marker to fine tune, but keep it to a
  // public spot rather than your front door.
  useEffect(() => {
    if (!mapContainer.current || mapRef.current || !MAPBOX_TOKEN || !pin) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAP_STYLE,
      center: [pin.lng, pin.lat],
      zoom: 15,
      attributionControl: false,
    });
    mapRef.current = map;

    const marker = new mapboxgl.Marker({ draggable: true, color: '#16a34a' })
      .setLngLat([pin.lng, pin.lat])
      .addTo(map);
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLngLat();
      setPin({ lat, lng });
    });
    markerRef.current = marker;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin !== null, MAPBOX_TOKEN]);

  function handleCategory(next: FoodCategory) {
    setCategory(next);
    // Re-suggest a window unless the poster has already set their own.
    if (!windowTouched) {
      const w = suggestedPickupWindow(next);
      setWindowStart(toLocalInput(w.start));
      setWindowEnd(toLocalInput(w.end));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) return setError('Give it a short title so people know what it is.');
    if (!pin) return setError('We need a pickup spot on the map.');

    setSubmitting(true);
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          quantity_label: quantity.trim() || undefined,
          photo_url: photoUrl || undefined,
          lat: pin.lat,
          lng: pin.lng,
          pickup_location_note: pickupNote.trim() || undefined,
          pickup_window_start: windowStart ? new Date(windowStart).toISOString() : undefined,
          pickup_window_end: windowEnd ? new Date(windowEnd).toISOString() : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Could not post the listing.');
      router.push(`/listing/${json.listing.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PhotoUploader value={photoUrl} onUploaded={setPhotoUrl} />

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">What is it?</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Three loaves of sourdough"
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
          maxLength={80}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_ORDER.map((c) => {
            const meta = CATEGORIES[c];
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => handleCategory(c)}
                className="rounded-full px-3 py-1.5 text-sm font-medium transition"
                style={{
                  backgroundColor: active ? meta.color : meta.tint,
                  color: active ? '#fff' : meta.color,
                }}
              >
                {meta.emoji} {meta.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-slate-500">{CATEGORY_DEFAULTS[category].label}.</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">How much? (optional)</label>
        <input
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="e.g. 1 bag, serves 4"
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
          maxLength={40}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Pickup from</label>
          <input
            type="datetime-local"
            value={windowStart}
            onChange={(e) => {
              setWindowTouched(true);
              setWindowStart(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm outline-none focus:border-green-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Pickup by</label>
          <input
            type="datetime-local"
            value={windowEnd}
            onChange={(e) => {
              setWindowTouched(true);
              setWindowEnd(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm outline-none focus:border-green-500"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Pickup spot</label>
        <input
          value={pickupNote}
          onChange={(e) => setPickupNote(e.target.value)}
          placeholder="e.g. leave at void deck, block 142, near the lift"
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
          maxLength={120}
        />
        <p className="mt-1 text-xs text-slate-500">
          Pick a public or shared spot people can find. No need to share your unit number.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Drag the pin to the spot</label>
        <div
          ref={mapContainer}
          className="h-44 w-full overflow-hidden rounded-2xl ring-1 ring-slate-200"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
      >
        {submitting ? 'Posting…' : 'Put it on the map'}
      </button>
    </form>
  );
}
