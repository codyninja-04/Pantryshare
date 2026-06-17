import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PostForm } from '@/components/listing/PostForm';
import { BottomNav } from '@/components/ui/BottomNav';

export default async function NewListingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Posting needs an account. Send them to log in, then straight back here.
  if (!user) {
    redirect('/login?next=/post/new');
  }

  return (
    <main className="min-h-dvh bg-white pb-24">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur">
        <Link href="/map" aria-label="Back to map" className="text-slate-500">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold text-slate-900">Share some food</h1>
      </header>

      <div className="mx-auto max-w-xl px-4 py-5">
        <PostForm />
      </div>

      <BottomNav />
    </main>
  );
}
