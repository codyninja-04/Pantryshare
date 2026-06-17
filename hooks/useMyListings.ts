'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Listing } from '@/types';

type Which = 'posted' | 'claimed';

/**
 * Loads the current user's own listings, either the ones they posted or the
 * ones they claimed. Used by the My pages.
 */
export function useMyListings(which: Which) {
  const supabase = useMemo(() => createClient(), []);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (active) {
          setListings([]);
          setLoading(false);
        }
        return;
      }

      const column = which === 'posted' ? 'posted_by' : 'claimed_by';
      const { data } = await supabase
        .from('listings')
        .select('*')
        .eq(column, user.id)
        .order('created_at', { ascending: false });

      if (active) {
        setListings(data ?? []);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [supabase, which]);

  return { listings, loading };
}
