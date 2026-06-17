import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ClaimedList } from '@/components/my/ClaimedList';
import { BottomNav } from '@/components/ui/BottomNav';

export default async function MyClaimedPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/my/claimed');
  }

  return (
    <main className="min-h-dvh bg-slate-50 pb-24">
      <header className="border-b border-slate-100 bg-white px-4 py-4">
        <div className="mx-auto max-w-xl">
          <h1 className="text-lg font-bold text-slate-900">Things I claimed</h1>
        </div>
      </header>

      <div className="mx-auto max-w-xl px-4 py-5">
        <ClaimedList />
      </div>

      <BottomNav />
    </main>
  );
}
