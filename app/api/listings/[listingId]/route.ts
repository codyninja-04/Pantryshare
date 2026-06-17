import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Listing } from '@/types';

type Params = { params: { listingId: string } };

// PATCH /api/listings/:id -> edit fields, or mark collected. Poster only,
// except the claimer may flip a claimed listing to collected.
export async function PATCH(req: Request, { params }: Params) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Log in to edit a listing' }, { status: 401 });
  }

  const { data: listing } = await supabase
    .from('listings')
    .select('posted_by, claimed_by, status')
    .eq('id', params.listingId)
    .single();

  if (!listing) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
  }

  const isPoster = listing.posted_by === user.id;
  const isClaimer = listing.claimed_by === user.id;
  if (!isPoster && !isClaimer) {
    return NextResponse.json({ error: 'Not your listing' }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  // Whitelist what each role can change.
  const allowedForPoster: (keyof Listing)[] = [
    'title',
    'description',
    'quantity_label',
    'photo_url',
    'pickup_location_note',
    'pickup_window_start',
    'pickup_window_end',
    'best_before',
    'status',
  ];

  const patch: Partial<Listing> = {};
  if (isPoster) {
    for (const key of allowedForPoster) {
      if (key in body) (patch as Record<string, unknown>)[key] = body[key];
    }
  }
  // Either party can confirm the handover happened.
  if (body.status === 'collected') {
    patch.status = 'collected';
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('listings')
    .update(patch)
    .eq('id', params.listingId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ listing: data });
}

// DELETE /api/listings/:id -> soft remove, poster only. We flip status to
// 'removed' rather than hard-deleting so any claimer history stays intact.
export async function DELETE(_req: Request, { params }: Params) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Log in to remove a listing' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('listings')
    .update({ status: 'removed' })
    .eq('id', params.listingId)
    .eq('posted_by', user.id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Could not remove listing' }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
