import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { FoodCategory, NewListingInput } from '@/types';

const CATEGORIES: FoodCategory[] = [
  'produce',
  'bakery',
  'pantry',
  'dairy',
  'cooked_meal',
  'frozen',
  'beverages',
  'other',
];

// GET /api/listings?lat=&lng=&radius= -> distance-sorted nearby listings
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat'));
  const lng = Number(searchParams.get('lng'));
  const radius = Number(searchParams.get('radius') ?? '2');

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json({ error: 'lat and lng are required' }, { status: 400 });
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc('nearby_listings', {
    user_lat: lat,
    user_lng: lng,
    radius_km: Number.isNaN(radius) ? 2 : radius,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ listings: data });
}

// POST /api/listings -> create a listing (must be logged in)
export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Log in to post a listing' }, { status: 401 });
  }

  let body: NewListingInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  if (!body.title?.trim()) {
    return NextResponse.json({ error: 'A title is required' }, { status: 400 });
  }
  if (!CATEGORIES.includes(body.category)) {
    return NextResponse.json({ error: 'Unknown category' }, { status: 400 });
  }
  if (typeof body.lat !== 'number' || typeof body.lng !== 'number') {
    return NextResponse.json({ error: 'A pickup location is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('listings')
    .insert({
      posted_by: user.id,
      title: body.title.trim(),
      description: body.description?.trim() || null,
      category: body.category,
      quantity_label: body.quantity_label?.trim() || null,
      photo_url: body.photo_url || null,
      lat: body.lat,
      lng: body.lng,
      pickup_location_note: body.pickup_location_note?.trim() || null,
      pickup_window_start: body.pickup_window_start || null,
      pickup_window_end: body.pickup_window_end || null,
      best_before: body.best_before || null,
    })
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? 'Could not create listing' },
      { status: 500 }
    );
  }

  return NextResponse.json({ listing: data }, { status: 201 });
}
