import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PostedList } from '@/components/my/PostedList';
import { BottomNav } from '@/components/ui/BottomNav';

export default async function MyPostedPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/my/posted');
  }

  return (
    <main className="min-h-dvh bg-slate-50 pb-24">
      <header className="border-b border-slate-100 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900">Things I posted</h1>
          <Link href="/post/new" className="text-sm font-semibold text-green-600">
            + New
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-xl px-4 py-5">
        <PostedList />
      </div>

      <BottomNav />
    </main>
  );
}
