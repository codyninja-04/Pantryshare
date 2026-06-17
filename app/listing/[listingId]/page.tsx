import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ListingDetail } from '@/components/listing/ListingDetail';
import { BottomNav } from '@/components/ui/BottomNav';

export default async function ListingPage({
  params,
}: {
  params: { listingId: string };
}) {
  const supabase = createClient();

  const [{ data: listing }, { data: userData }] = await Promise.all([
    supabase.from('listings').select('*').eq('id', params.listingId).single(),
    supabase.auth.getUser(),
  ]);

  if (!listing || listing.status === 'removed') {
    notFound();
  }

  return (
    <main className="min-h-dvh bg-white pb-24">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur">
        <Link href="/map" aria-label="Back to map" className="text-slate-500">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
        <span className="text-sm font-medium text-slate-500">Back to map</span>
      </header>

      <ListingDetail listing={listing} currentUserId={userData.user?.id ?? null} />

      <BottomNav />
    </main>
  );
}
