-- PantryShare initial schema
-- Run this in the Supabase SQL editor before anything else.

-- Extensions. earthdistance gives us ll_to_earth / earth_distance for the geo index.
create extension if not exists "pgcrypto";
create extension if not exists "postgis";
create extension if not exists "cube";
create extension if not exists "earthdistance";

-- Listings: surplus food posts
create table if not exists listings (
  id                    uuid primary key default gen_random_uuid(),
  posted_by             uuid not null references auth.users(id) on delete cascade,
  title                 text not null,
  description           text,
  category              text not null check (category in (
                          'produce', 'bakery', 'pantry', 'dairy',
                          'cooked_meal', 'frozen', 'beverages', 'other'
                        )),
  quantity_label        text,                          -- e.g. "3 loaves", "1 bag", "serves 4"
  photo_url             text,
  lat                   double precision not null,
  lng                   double precision not null,
  pickup_location_note  text,                          -- e.g. "leave at void deck, block 142"
  pickup_window_start   timestamptz,
  pickup_window_end     timestamptz,
  best_before           date,
  status                text not null default 'available'
                        check (status in ('available', 'claimed', 'collected', 'expired', 'removed')),
  claimed_by            uuid references auth.users(id),
  claimed_at            timestamptz,
  created_at            timestamptz default now()
);

-- Reports: flag listings that are inappropriate, expired, or spam
create table if not exists listing_reports (
  id              uuid primary key default gen_random_uuid(),
  listing_id      uuid not null references listings(id) on delete cascade,
  reported_by     uuid not null references auth.users(id),
  reason          text not null check (reason in (
                    'spoiled', 'spam', 'inappropriate', 'already_gone', 'other'
                  )),
  note            text,
  reported_at     timestamptz default now()
);

-- A short message thread between a poster and a claimer, so they can sort out
-- pickup without swapping phone numbers.
create table if not exists listing_messages (
  id            uuid primary key default gen_random_uuid(),
  listing_id    uuid not null references listings(id) on delete cascade,
  sender_id     uuid not null references auth.users(id) on delete cascade,
  body          text not null,
  created_at    timestamptz default now()
);

-- Simple user trust signal: completed exchanges build a quiet reputation
create table if not exists user_stats (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  listings_posted   integer not null default 0,
  listings_claimed  integer not null default 0,
  reports_against   integer not null default 0,
  updated_at        timestamptz default now()
);

-- Index for geo queries
create index if not exists idx_listings_location on listings using gist (
  ll_to_earth(lat, lng)
);

create index if not exists idx_listings_status on listings (status);
create index if not exists idx_messages_listing on listing_messages (listing_id, created_at);

-- View: active listings only, hiding anything expired or removed
create or replace view active_listings as
select *
from listings
where status = 'available'
  and (best_before is null or best_before >= current_date);

-- Distance-sorted nearby lookup. Pushes the filtering to the database
-- instead of pulling every row into the app and computing haversine there.
create or replace function nearby_listings(
  user_lat double precision,
  user_lng double precision,
  radius_km double precision default 2
)
returns setof listings as $$
  select *
  from active_listings
  where earth_distance(
    ll_to_earth(lat, lng),
    ll_to_earth(user_lat, user_lng)
  ) <= radius_km * 1000
  order by earth_distance(
    ll_to_earth(lat, lng),
    ll_to_earth(user_lat, user_lng)
  ) asc;
$$ language sql stable;

-- Keep user_stats roughly in step as listings get posted and claimed.
create or replace function bump_stats_on_listing()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    insert into user_stats (user_id, listings_posted)
    values (new.posted_by, 1)
    on conflict (user_id) do update
      set listings_posted = user_stats.listings_posted + 1,
          updated_at = now();
  elsif (tg_op = 'UPDATE'
         and new.status = 'claimed'
         and old.status <> 'claimed'
         and new.claimed_by is not null) then
    insert into user_stats (user_id, listings_claimed)
    values (new.claimed_by, 1)
    on conflict (user_id) do update
      set listings_claimed = user_stats.listings_claimed + 1,
          updated_at = now();
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_stats_on_listing on listings;
create trigger trg_stats_on_listing
  after insert or update on listings
  for each row execute function bump_stats_on_listing();

-- Row level security
alter table listings          enable row level security;
alter table listing_reports   enable row level security;
alter table listing_messages  enable row level security;
alter table user_stats        enable row level security;

-- Anyone can read listings, including anonymous browsers
drop policy if exists "public read listings" on listings;
create policy "public read listings"
  on listings for select using (true);

drop policy if exists "authenticated users can post" on listings;
create policy "authenticated users can post"
  on listings for insert
  with check (auth.uid() = posted_by);

-- Poster can edit their own listing, claimer can update the one they hold
drop policy if exists "poster or claimer can update" on listings;
create policy "poster or claimer can update"
  on listings for update
  using (auth.uid() = posted_by or auth.uid() = claimed_by);

drop policy if exists "authenticated can report" on listing_reports;
create policy "authenticated can report"
  on listing_reports for insert
  with check (auth.uid() = reported_by);

-- Only the two people involved in a listing can read or send its messages
drop policy if exists "thread members read messages" on listing_messages;
create policy "thread members read messages"
  on listing_messages for select
  using (
    auth.uid() = sender_id
    or auth.uid() in (
      select posted_by from listings where id = listing_id
      union
      select claimed_by from listings where id = listing_id
    )
  );

drop policy if exists "thread members send messages" on listing_messages;
create policy "thread members send messages"
  on listing_messages for insert
  with check (
    auth.uid() = sender_id
    and auth.uid() in (
      select posted_by from listings where id = listing_id
      union
      select claimed_by from listings where id = listing_id
    )
  );

drop policy if exists "users read own stats" on user_stats;
create policy "users read own stats"
  on user_stats for select
  using (auth.uid() = user_id);
