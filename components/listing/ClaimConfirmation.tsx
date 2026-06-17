'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Listing, ListingMessage } from '@/types';

function formatWindow(start: string | null, end: string | null): string {
  if (!start && !end) return 'No set window, message to arrange a time.';
  const opts: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  };
  const s = start ? new Date(start).toLocaleString(undefined, opts) : null;
  const e = end ? new Date(end).toLocaleString(undefined, opts) : null;
  if (s && e) return `${s} – ${e}`;
  return s ?? e ?? '';
}

/**
 * Shown once a listing is claimed. Surfaces the pickup spot and window up top,
 * then a small message thread so the two people can sort out details without
 * swapping phone numbers.
 */
export function ClaimConfirmation({
  listing,
  currentUserId,
}: {
  listing: Listing;
  currentUserId: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [messages, setMessages] = useState<ListingMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('listing_messages')
        .select('*')
        .eq('listing_id', listing.id)
        .order('created_at', { ascending: true });
      if (active) setMessages(data ?? []);
    })();

    const channel = supabase
      .channel(`messages-${listing.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'listing_messages',
          filter: `listing_id=eq.${listing.id}`,
        },
        (payload) => {
          setMessages((prev) => {
            const row = payload.new as ListingMessage;
            return prev.some((m) => m.id === row.id) ? prev : [...prev, row];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [supabase, listing.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setSending(true);
    setDraft('');
    const { error } = await supabase
      .from('listing_messages')
      .insert({ listing_id: listing.id, sender_id: currentUserId, body });
    if (error) setDraft(body); // put it back so nothing is lost
    setSending(false);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-green-50 p-4 ring-1 ring-green-100">
        <p className="text-sm font-semibold text-green-800">You claimed this 🎉</p>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-slate-500">Where</dt>
            <dd className="font-medium text-slate-800">
              {listing.pickup_location_note ?? 'See the pin on the map.'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">When</dt>
            <dd className="font-medium text-slate-800">
              {formatWindow(listing.pickup_window_start, listing.pickup_window_end)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl ring-1 ring-slate-200">
        <div className="border-b border-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700">
          Messages
        </div>
        <div className="max-h-64 space-y-2 overflow-y-auto p-3">
          {messages.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-400">
              Say hi and confirm a pickup time.
            </p>
          )}
          {messages.map((m) => {
            const mine = m.sender_id === currentUserId;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                    mine ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {m.body}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-slate-100 p-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message…"
            className="flex-1 rounded-full border border-slate-300 px-3 py-2 text-sm outline-none focus:border-green-500"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="rounded-full bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
