-- Luxpackers core schema.
-- Rule of the house: the browser never talks to this database. The Next.js server does,
-- and row level security still applies to everything it does on behalf of a signed-in person.

create type public.user_role as enum ('customer', 'admin');
create type public.enquiry_kind as enum ('trip', 'support', 'issue', 'internship');
create type public.enquiry_status as enum ('new', 'contacted', 'planning', 'won', 'closed');
create type public.alert_status as enum ('waiting', 'sent', 'failed');

-- People ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 120),
  phone text not null default '' check (char_length(phone) <= 24),
  avatar_url text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.handle_user_email_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;

create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Catalogue ------------------------------------------------------------------
create table public.destinations (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  region text not null check (region in ('India', 'International')),
  summary text not null,
  body text[] not null default '{}',
  best_months text not null default '',
  flight_time text not null default '',
  currency text not null default '',
  language text not null default '',
  photo text not null,
  gallery text[] not null default '{}',
  position int not null default 100,
  is_published boolean not null default true
);

create table public.trips (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  destination_id bigint not null references public.destinations (id),
  name text not null,
  summary text not null,
  route text[] not null default '{}',
  nights int not null check (nights between 1 and 60),
  days int not null check (days between 1 and 61),
  price_inr int check (price_inr > 0),
  style text not null,
  highlights text[] not null default '{}',
  inclusions text[] not null default '{}',
  exclusions text[] not null default '{}',
  itinerary jsonb not null default '[]' check (jsonb_typeof(itinerary) = 'array'),
  photo text not null,
  gallery text[] not null default '{}',
  position int not null default 100,
  is_published boolean not null default true
);
create index trips_destination_idx on public.trips (destination_id);

create table public.departures (
  id bigint generated always as identity primary key,
  trip_id bigint not null references public.trips (id) on delete cascade,
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  seats_total int not null check (seats_total > 0),
  seats_left int not null check (seats_left >= 0),
  price_inr int check (price_inr > 0),
  is_published boolean not null default true,
  check (seats_left <= seats_total)
);
create index departures_trip_idx on public.departures (trip_id, starts_on);
create index departures_date_idx on public.departures (starts_on) where is_published;

create table public.saved_trips (
  user_id uuid not null references public.profiles (id) on delete cascade,
  trip_id bigint not null references public.trips (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, trip_id)
);
create index saved_trips_trip_idx on public.saved_trips (trip_id);

-- Enquiries ------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind public.enquiry_kind not null default 'trip',
  user_id uuid references public.profiles (id) on delete set null,
  trip_id bigint references public.trips (id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254),
  phone text not null default '' check (char_length(phone) <= 24),
  destination text not null default '' check (char_length(destination) <= 120),
  travel_month text not null default '' check (char_length(travel_month) <= 40),
  travellers int check (travellers between 1 and 99),
  message text not null check (char_length(message) between 1 and 4000),
  details jsonb not null default '{}' check (pg_column_size(details) < 16000),
  status public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_created_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status, created_at desc);
create index enquiries_user_idx on public.enquiries (user_id, created_at desc);
create index enquiries_trip_idx on public.enquiries (trip_id);

-- The office side of an enquiry. Customers can never read this table.
create table public.enquiry_desk (
  enquiry_id uuid primary key references public.enquiries (id) on delete cascade,
  client_key uuid not null unique,
  ip_hash text not null,
  note text not null default '' check (char_length(note) <= 4000),
  alert_status public.alert_status not null default 'waiting',
  alert_attempts int not null default 0,
  alert_error text not null default '',
  alert_next_at timestamptz not null default now(),
  alert_sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index enquiry_desk_ip_idx on public.enquiry_desk (ip_hash, created_at desc);
create index enquiry_desk_alert_idx on public.enquiry_desk (alert_next_at) where alert_status = 'waiting';

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger enquiries_touch before update on public.enquiries
  for each row execute function public.touch_updated_at();

-- One transaction: throttle, store the enquiry, queue the WhatsApp alert.
-- client_key makes a double tap or a retried request return the same enquiry.
create function public.submit_enquiry(p jsonb, p_user uuid, p_client_key uuid, p_ip_hash text)
returns table (id uuid, reference text, is_new boolean)
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_ref text; v_trip bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));

  select e.id, e.reference into v_id, v_ref
    from public.enquiry_desk d join public.enquiries e on e.id = d.enquiry_id
   where d.client_key = p_client_key and d.ip_hash = p_ip_hash;
  if found then return query select v_id, v_ref, false; return; end if;

  if (select count(*) from public.enquiry_desk d
       where d.ip_hash = p_ip_hash and d.created_at > now() - interval '1 hour') >= 8 then
    raise exception 'rate_limited' using errcode = 'P0429';
  end if;

  if coalesce(p ->> 'trip', '') <> '' then
    select t.id into v_trip from public.trips t where t.slug = p ->> 'trip' and t.is_published;
  end if;

  v_ref := 'LX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.enquiries
    (reference, kind, user_id, trip_id, name, email, phone, destination, travel_month, travellers, message, details)
  values (
    v_ref, (p ->> 'kind')::public.enquiry_kind, p_user, v_trip, p ->> 'name', lower(p ->> 'email'),
    coalesce(p ->> 'phone', ''), coalesce(p ->> 'destination', ''), coalesce(p ->> 'travelMonth', ''),
    (p ->> 'travellers')::int, p ->> 'message', coalesce(p -> 'details', '{}'::jsonb))
  returning enquiries.id into v_id;
  insert into public.enquiry_desk (enquiry_id, client_key, ip_hash) values (v_id, p_client_key, p_ip_hash);
  return query select v_id, v_ref, true;
end $$;

-- Hands out due alerts. SKIP LOCKED means two servers never send the same one at once.
create function public.claim_alerts(p_limit int)
returns table (enquiry_id uuid, reference text, kind text, name text, email text, phone text,
               destination text, trip text, message text, attempts int)
language sql security definer set search_path = '' as $$
  with due as (
    select d.enquiry_id from public.enquiry_desk d
     where d.alert_status = 'waiting' and d.alert_next_at <= now()
     order by d.alert_next_at limit least(p_limit, 50) for update skip locked
  ), claimed as (
    update public.enquiry_desk d
       set alert_attempts = d.alert_attempts + 1,
           alert_next_at = now() + make_interval(mins => (2 ^ least(d.alert_attempts + 1, 8))::int)
      from due where d.enquiry_id = due.enquiry_id
    returning d.enquiry_id, d.alert_attempts
  )
  select e.id, e.reference, e.kind::text, e.name, e.email, e.phone, e.destination,
         coalesce(t.name, ''), e.message, c.alert_attempts
    from claimed c join public.enquiries e on e.id = c.enquiry_id
    left join public.trips t on t.id = e.trip_id;
$$;

-- Access rules ---------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.destinations enable row level security;
alter table public.trips enable row level security;
alter table public.departures enable row level security;
alter table public.saved_trips enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_desk enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant select on public.destinations, public.trips, public.departures to anon, authenticated;
grant select on public.profiles, public.enquiries, public.enquiry_desk to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant select, insert, delete on public.saved_trips to authenticated;
grant update (status) on public.enquiries to authenticated;
grant update (note) on public.enquiry_desk to authenticated;
grant execute on function public.is_admin() to authenticated;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

create policy "published destinations" on public.destinations for select to anon, authenticated using (is_published);
create policy "published trips" on public.trips for select to anon, authenticated using (is_published);
create policy "published departures" on public.departures for select to anon, authenticated using (is_published);

create policy "read own profile, admin reads all" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own saved trips" on public.saved_trips for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "read own enquiries, admin reads all" on public.enquiries for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "admin updates enquiries" on public.enquiries for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin reads desk" on public.enquiry_desk for select to authenticated using ((select public.is_admin()));
create policy "admin updates desk" on public.enquiry_desk for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
