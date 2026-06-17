import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// POST /api/listings/:id/claim
//
// The whole race-condition story lives in this one query. The availability
// check is part of the update (.eq('status', 'available')), so the row only
// changes if it is still free at the exact moment the write runs. If two people
// claim within milliseconds of each other, only one update touches a row and
// the other comes back empty, which we report as a clean 409. Never split this
// into a read-then-write, that reopens the race.
export async function POST(_req: Request, { params }: { params: { listingId: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Log in to claim this' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('listings')
    .update({
      status: 'claimed',
      claimed_by: user.id,
      claimed_at: new Date().toISOString(),
    })
    .eq('id', params.listingId)
    .eq('status', 'available') // makes the claim atomic
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: 'This listing was just claimed by someone else' },
      { status: 409 }
    );
  }

  return NextResponse.json({ listing: data });
}
