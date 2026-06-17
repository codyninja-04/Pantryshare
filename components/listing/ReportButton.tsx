'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { ReportReason } from '@/types';

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'spoiled', label: 'Looks spoiled or unsafe' },
  { value: 'already_gone', label: 'Already gone' },
  { value: 'spam', label: 'Spam' },
  { value: 'inappropriate', label: 'Inappropriate' },
  { value: 'other', label: 'Something else' },
];

export function ReportButton({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  async function report(reason: ReportReason) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = `/login?next=/listing/${listingId}`;
      return;
    }
    await supabase
      .from('listing_reports')
      .insert({ listing_id: listingId, reported_by: user.id, reason });
    setDone(true);
    setOpen(false);
  }

  if (done) {
    return <p className="text-center text-xs text-slate-400">Thanks, we will take a look.</p>;
  }

  return (
    <div className="text-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-xs text-slate-400 underline-offset-2 hover:underline"
      >
        Report this listing
      </button>
      {open && (
        <div className="mt-2 space-y-1 rounded-xl bg-slate-50 p-2 text-left ring-1 ring-slate-200">
          {REASONS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => report(r.value)}
              className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-slate-600 hover:bg-white"
            >
              {r.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
