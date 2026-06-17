# PantryShare

A map-based surplus food sharing platform. Anyone with extra food, bought too much, moving out, going overseas, can pin it on a map. Anyone nearby can claim it. No registration with a charity, no rigid pickup hours, no stigma. Just neighbours cutting food waste and quietly helping each other out.

Built with Next.js 14, TypeScript, Supabase, Mapbox GL JS, and Tailwind CSS.

## What is in here

This is the Phase 1 MVP plus a good chunk of Phase 2:

- Magic link auth. Browsing the map is open to everyone, posting and claiming need a quick email login.
- A map-first home. Open the app, see food pins near you, coloured by category.
- Post a listing in under a minute: photo, title, category, quantity, pickup window, and a pin you drag to a public spot.
- A claim flow that is safe against two people claiming the same thing at once.
- Live map updates. Claimed listings vanish for everyone within a couple of seconds.
- My posted and my claimed history.
- An auto-expiry cron job that keeps stale posts off the map.
- Listing reports, a small in-app message thread between poster and claimer, and category and distance filters.

## Getting started

```bash
npm install
cp .env.local.example .env.local
# fill in your Supabase and Mapbox credentials
npm run dev
```

The app runs on http://localhost:3000.

### Supabase setup

1. Create a Supabase project.
2. In the SQL editor, paste and run `supabase/migrations/001_initial_schema.sql`. It enables the extensions (`pgcrypto`, `postgis`, `cube`, `earthdistance`), creates the tables, the `nearby_listings` function, the geo index, and the row level security policies.
3. Create a public Storage bucket named `listing-photos`. The upload route writes here after stripping EXIF.
4. Optionally regenerate the typed client:
   ```bash
   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
   ```

### Environment variables

See `.env.local.example`. You need a Supabase URL, anon key and service role key, a Mapbox public token, your app URL, and a `CRON_SECRET` for the expiry job.

## A few design notes

- **No stigma, ever.** The copy never frames anyone as needy or a charity recipient. It is two neighbours swapping food, and the UI keeps it that way.
- **Privacy in the photos.** Every uploaded image is re-encoded with `sharp` server-side, which strips EXIF including any embedded GPS, so a photo can never leak where someone lives. The pin is also meant for a public spot, not a front door.
- **The claim is atomic.** Claiming is a single conditional update (`status = 'available'` is part of the write), never a read-then-write, so a race between two claimers always resolves cleanly to one winner and one clear "just claimed by someone else".
- **Distance, not districts.** Nearby search is pure distance, so a listing just across an area boundary still shows up.

## Deployment

Push to GitHub, connect to Vercel, and add the environment variables. The `vercel.json` registers the expiry cron at `/api/cron/expire-listings` every 30 minutes. Restrict your Mapbox token to the production domain before going live.

## Project layout

```
app/         routes: landing, login, map, post, listing detail, my pages, API routes
components/  map, listing, my, and ui building blocks
hooks/       location, nearby listings, my listings
lib/         supabase clients, mapbox, distance, expiry, category palette
supabase/    SQL migration
types/       shared TypeScript types
```
