-- Stonkzz traffic dashboard: one-time Supabase setup.
-- Run in Supabase > project "Stonkz Waitlist DATA" > SQL Editor. Safe to run again.
-- Then set the dashboard passphrase with the line at the very bottom.

-- 1. One table for visits and clicks from every site (Daily, School, waitlist)
create table if not exists public.site_events (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  site         text not null check (site in ('daily','school','waitlist','courses')),
  event        text not null check (char_length(event) between 1 and 40),
  label        text check (char_length(label) <= 120),
  path         text check (char_length(path) <= 200),
  utm_source   text check (char_length(utm_source) <= 80),
  utm_medium   text check (char_length(utm_medium) <= 80),
  utm_campaign text check (char_length(utm_campaign) <= 80),
  utm_content  text check (char_length(utm_content) <= 80),
  utm_term     text check (char_length(utm_term) <= 80),
  ref_host     text check (char_length(ref_host) <= 120),
  device       text check (device in ('phone','tablet','desktop')),
  visitor_id   text check (char_length(visitor_id) <= 64),
  session_id   text check (char_length(session_id) <= 64)
);
create index if not exists site_events_created_at on public.site_events (created_at);

-- The sites may add rows; nobody can read them from a browser.
alter table public.site_events enable row level security;
drop policy if exists "sites can log events" on public.site_events;
create policy "sites can log events" on public.site_events for insert to anon with check (true);
revoke all on public.site_events from anon, authenticated;
grant insert on public.site_events to anon;

-- 2. The waitlist keeps one more tag (which video / post)
alter table public.waitlist add column if not exists utm_content text;
alter table public.waitlist add column if not exists created_at timestamptz default now();

-- 3. Dashboard passphrase, stored only as a bcrypt hash
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.dashboard_key (
  id   int primary key default 1 check (id = 1),
  hash text not null
);

create or replace function public.set_traffic_dashboard_key(p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if char_length(coalesce(p_key, '')) < 12 then
    raise exception 'Use a passphrase of at least 12 characters';
  end if;
  insert into private.dashboard_key (id, hash)
  values (1, extensions.crypt(p_key, extensions.gen_salt('bf', 10)))
  on conflict (id) do update set hash = excluded.hash;
end $$;
revoke execute on function public.set_traffic_dashboard_key(text) from public, anon, authenticated;

-- 4. What the dashboard reads: site_events + the older qr_visits + waitlist signups.
--    Only works with the passphrase.
create or replace function public.traffic_events(p_key text, p_from timestamptz, p_to timestamptz)
returns table (
  t timestamptz, site text, event text, label text, path text,
  utm_source text, utm_medium text, utm_campaign text, utm_content text,
  ref_host text, device text, visitor_id text, session_id text
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.dashboard_key k
                 where k.hash = extensions.crypt(coalesce(p_key, ''), k.hash)) then
    raise exception 'Wrong passphrase' using errcode = '28000';
  end if;
  if p_to <= p_from or p_to - p_from > interval '400 days' then
    raise exception 'Pick a range of up to 400 days';
  end if;
  return query
    select e.created_at, e.site, e.event, e.label, e.path,
           e.utm_source, e.utm_medium, e.utm_campaign, e.utm_content,
           e.ref_host, e.device, e.visitor_id, e.session_id
      from public.site_events e
     where e.created_at >= p_from and e.created_at < p_to
    union all
    select v.created_at, 'waitlist', 'landing', null, v.path,
           lower(v.utm_source), lower(v.utm_medium), lower(v.utm_campaign), null,
           null, null, v.visitor_id, null
      from public.qr_visits v
     where v.created_at >= p_from and v.created_at < p_to
    union all
    select w.created_at, 'waitlist', 'signup', null, null,
           lower(w.utm_source), lower(w.utm_medium), lower(w.utm_campaign), lower(w.utm_content),
           null, null, w.visitor_id, null
      from public.waitlist w
     where w.created_at >= p_from and w.created_at < p_to
    order by 1
    limit 200000;
end $$;
revoke execute on function public.traffic_events(text, timestamptz, timestamptz) from public, authenticated;
grant execute on function public.traffic_events(text, timestamptz, timestamptz) to anon;

-- 5. Set your passphrase (12+ characters). Type it here only; never paste it in chat or a file.
-- select public.set_traffic_dashboard_key('type-a-long-passphrase-here');
