import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/cron/expire-listings
//
// Vercel hits this every 30 minutes. It sweeps up any listing whose pickup
// window has fully passed and is still sitting as available or claimed, and
// marks it expired so the map stays clean without anyone tidying by hand.
//
// In production Vercel sends an Authorization: Bearer <CRON_SECRET> header.
// We check it so the endpoint cannot be triggered by just anyone.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get('authorization');
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from('listings')
    .update({ status: 'expired' })
    .in('status', ['available', 'claimed'])
    .lt('pickup_window_end', new Date().toISOString())
    .select('id');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ expired: data?.length ?? 0 });
}
