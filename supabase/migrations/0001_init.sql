-- Gatherly initial schema, RLS, storage, and helper functions

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free', 'plus', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text,
  configuration jsonb not null default '{}'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  preview_url text,
  tags text[] not null default '{}',
  is_premium boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  event_type text not null default 'custom',
  title text not null default 'Untitled event',
  host_name text,
  description text,
  slug text,
  start_at timestamptz,
  end_at timestamptz,
  timezone text not null default 'America/New_York',
  location_type text not null default 'physical'
    check (location_type in ('physical', 'virtual', 'hybrid')),
  venue_name text,
  address text,
  virtual_url text,
  visibility text not null default 'unlisted'
    check (visibility in ('public', 'unlisted', 'private')),
  password_hash text,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  template_id uuid references public.templates (id) on delete set null,
  cover_image_url text,
  rsvp_deadline timestamptz,
  max_party_size integer default 10,
  allow_plus_ones boolean not null default true,
  allow_unknown_guests boolean not null default true,
  invitation_code text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index events_slug_unique on public.events (lower(slug))
  where slug is not null;

create table public.event_pages (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.events (id) on delete cascade,
  configuration jsonb not null default '{}'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  email text,
  phone text,
  party_name text,
  party_size integer not null default 1,
  invitation_token text not null default encode(gen_random_bytes(16), 'hex'),
  invitation_status text not null default 'not_sent'
    check (invitation_status in (
      'not_sent', 'sent', 'viewed', 'attending', 'declined', 'maybe', 'no_response'
    )),
  notes text,
  created_at timestamptz not null default now()
);

create unique index guests_token_unique on public.guests (invitation_token);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  attendee_name text not null,
  email text,
  phone text,
  status text not null check (status in ('yes', 'no', 'maybe')),
  guest_count integer not null default 1,
  message text,
  submitted_at timestamptz not null default now()
);

create unique index rsvps_event_email_unique
  on public.rsvps (event_id, lower(email))
  where email is not null;

create table public.rsvp_questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  question text not null,
  question_type text not null
    check (question_type in (
      'text', 'long_text', 'yes_no', 'multiple_choice', 'dropdown', 'checkbox', 'number'
    )),
  required boolean not null default false,
  options jsonb,
  display_order integer not null default 0
);

create table public.rsvp_answers (
  id uuid primary key default gen_random_uuid(),
  rsvp_id uuid not null references public.rsvps (id) on delete cascade,
  question_id uuid not null references public.rsvp_questions (id) on delete cascade,
  answer text
);

create table public.event_schedule (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null,
  description text,
  start_time text,
  end_time text,
  display_order integer not null default 0
);

create table public.event_updates (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  title text not null,
  message text not null,
  published_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  media_type text not null default 'image',
  alt_text text,
  created_at timestamptz not null default now()
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  guest_id uuid references public.guests (id) on delete set null,
  event_type text not null,
  session_id text,
  created_at timestamptz not null default now()
);

create index analytics_events_event_id_idx on public.analytics_events (event_id);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider_customer_id text,
  provider_subscription_id text,
  plan text not null default 'free',
  status text not null default 'inactive',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger event_pages_updated_at
  before update on public.event_pages
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Helper: is the current user the event owner?
-- ---------------------------------------------------------------------------

create or replace function public.is_event_owner(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.events
    where id = p_event_id and owner_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.events enable row level security;
alter table public.event_pages enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.rsvp_questions enable row level security;
alter table public.rsvp_answers enable row level security;
alter table public.event_schedule enable row level security;
alter table public.event_updates enable row level security;
alter table public.media enable row level security;
alter table public.analytics_events enable row level security;
alter table public.subscriptions enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

create policy "templates_public_read" on public.templates
  for select using (is_active = true);

create policy "events_owner_all" on public.events
  for all using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "events_public_read" on public.events
  for select using (
    status = 'published' and visibility in ('public', 'unlisted')
  );

create policy "event_pages_owner_all" on public.event_pages
  for all using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

create policy "event_pages_public_read" on public.event_pages
  for select using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and e.status = 'published'
        and e.visibility in ('public', 'unlisted')
    )
  );

create policy "guests_owner_all" on public.guests
  for all using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

create policy "rsvps_owner_all" on public.rsvps
  for all using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

create policy "rsvp_questions_owner_all" on public.rsvp_questions
  for all using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

create policy "rsvp_questions_public_read" on public.rsvp_questions
  for select using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and e.status = 'published'
        and e.visibility in ('public', 'unlisted')
    )
  );

create policy "rsvp_answers_owner_read" on public.rsvp_answers
  for select using (
    exists (
      select 1 from public.rsvps r
      where r.id = rsvp_id and public.is_event_owner(r.event_id)
    )
  );

create policy "event_schedule_owner_all" on public.event_schedule
  for all using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

create policy "event_updates_owner_all" on public.event_updates
  for all using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

create policy "event_updates_public_read" on public.event_updates
  for select using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and e.status = 'published'
        and e.visibility in ('public', 'unlisted')
    )
  );

create policy "media_owner_all" on public.media
  for all using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "media_public_read" on public.media
  for select using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and e.status = 'published'
        and e.visibility in ('public', 'unlisted')
    )
  );

create policy "analytics_owner_read" on public.analytics_events
  for select using (public.is_event_owner(event_id));

create policy "subscriptions_own" on public.subscriptions
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('event-media', 'event-media', true)
on conflict (id) do nothing;

create policy "event_media_public_read"
  on storage.objects for select
  using (bucket_id = 'event-media');

create policy "event_media_owner_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'event-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "event_media_owner_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'event-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "event_media_owner_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'event-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Hide password hashes from the public SELECT policy by using a column grant.
-- Authenticated owners still need the hash for settings; the app never returns
-- it on public invitation queries.

grant usage on schema public to anon, authenticated;

grant select on public.templates to anon, authenticated;
grant select on public.event_pages to anon, authenticated;
grant select on public.rsvp_questions to anon, authenticated;
grant select on public.event_updates to anon, authenticated;
grant select on public.media to anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select, insert, update, delete on public.event_pages to authenticated;
grant select, insert, update, delete on public.guests to authenticated;
grant select, insert, update, delete on public.rsvps to authenticated;
grant select, insert, update, delete on public.rsvp_questions to authenticated;
grant select, insert, update, delete on public.rsvp_answers to authenticated;
grant select, insert, update, delete on public.event_schedule to authenticated;
grant select, insert, update, delete on public.event_updates to authenticated;
grant select, insert, update, delete on public.media to authenticated;
grant select, insert, update, delete on public.analytics_events to authenticated;
grant select, insert, update, delete on public.subscriptions to authenticated;

revoke all on public.events from anon;
grant select (
  id, event_type, title, host_name, description, slug,
  start_at, end_at, timezone, location_type, venue_name, address, virtual_url,
  visibility, status, template_id, cover_image_url, rsvp_deadline,
  max_party_size, allow_plus_ones, allow_unknown_guests,
  published_at, created_at, updated_at
) on public.events to anon;

grant usage, select on all sequences in schema public to anon, authenticated;
