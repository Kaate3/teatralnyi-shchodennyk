-- Театральний щоденник — багатокористувацька схема.
-- Виконайте весь файл у Supabase → SQL Editor (або `supabase db push`).

create extension if not exists citext;

-- ── Профілі ───────────────────────────────────────────────────
do $$ begin create type public.privacy as enum ('public', 'friends', 'private'); exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     citext unique check (username ~ '^[a-z0-9_.]{3,24}$'),
  display_name text not null default '',
  city         text,
  bio          text,
  avatar_path  text,
  privacy      public.privacy not null default 'public',
  created_at   timestamptz not null default now()
);

-- профіль створюється автоматично при першому вході (Google чи email).
-- Email у профіль НЕ копіюється: він лишається тільки в auth.users, недоступній через API.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_path)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
          null)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ── Друзі ─────────────────────────────────────────────────────
create table if not exists public.friendships (
  requester  uuid not null references public.profiles(id) on delete cascade,
  addressee  uuid not null references public.profiles(id) on delete cascade,
  accepted   boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);

create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.friendships f where f.accepted and
    ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a)));
$$;

-- чи може поточний користувач бачити щоденник людини
create or replace function public.can_view_diary(owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select owner = auth.uid() or exists (
    select 1 from public.profiles p where p.id = owner and (
      p.privacy = 'public' or (p.privacy = 'friends' and public.are_friends(owner, auth.uid()))));
$$;

-- ── Театри (спільний довідник для всіх) ───────────────────────
create table if not exists public.theatres (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  city       text not null default '',
  address    text,
  website    text,
  lat        double precision,
  lng        double precision,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- ── Вистави (спільна інформація про подію) ────────────────────
create table if not exists public.shows (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  theatre_id  uuid references public.theatres(id) on delete set null,
  stage       text,
  city        text,
  starts_at   timestamptz,
  url         text,
  poster_url  text,
  poster_path text,
  director    text,
  playwright  text,
  actors      text[] not null default '{}',
  genres      text[] not null default '{}',
  duration    text,
  description text,
  created_by  uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Записи у щоденниках: хто був / піде, і його враження ─────
do $$ begin create type public.show_status as enum ('seen', 'planned', 'wish'); exception when duplicate_object then null; end $$;
do $$ begin create type public.invite_state as enum ('owner', 'pending', 'accepted', 'declined'); exception when duplicate_object then null; end $$;

create table if not exists public.entries (
  id           uuid primary key default gen_random_uuid(),
  show_id      uuid not null references public.shows(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  status       public.show_status not null default 'planned',
  invite_state public.invite_state not null default 'owner',
  invited_by   uuid references public.profiles(id) on delete set null,
  rating       smallint check (rating between 1 and 10),
  review       text,
  quote        text,
  seat_row     text,
  seat_number  text,
  price        numeric(10,2),
  companions_text text,   -- ті, хто без акаунта
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (show_id, user_id)
);
create index if not exists entries_user_idx on public.entries (user_id);
create index if not exists entries_show_idx on public.entries (show_id);

-- чи бере поточний користувач участь у виставі (будь-який стан, крім declined)
create or replace function public.is_participant(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.entries e where e.show_id = s and e.user_id = auth.uid() and e.invite_state <> 'declined');
$$;
-- чи бачить поточний користувач виставу: учасник або в чиємусь відкритому щоденнику
create or replace function public.can_see_show(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_participant(s) or exists (
    select 1 from public.entries e where e.show_id = s and e.invite_state in ('owner', 'accepted') and public.can_view_diary(e.user_id));
$$;

create table if not exists public.photos (
  id         uuid primary key default gen_random_uuid(),
  show_id    uuid not null references public.shows(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  kind       text not null default 'look' check (kind in ('ticket', 'programme', 'look')),
  path       text not null,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists shows_touch on public.shows;
create trigger shows_touch before update on public.shows for each row execute function public.touch_updated_at();
drop trigger if exists entries_touch on public.entries;
create trigger entries_touch before update on public.entries for each row execute function public.touch_updated_at();

-- ── Row Level Security ────────────────────────────────────────
alter table public.profiles    enable row level security;
alter table public.friendships enable row level security;
alter table public.theatres    enable row level security;
alter table public.shows       enable row level security;
alter table public.entries     enable row level security;
alter table public.photos      enable row level security;

-- профілі: імʼя, нік і аватар бачать усі, хто увійшов (для пошуку за ніком)
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (true);
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists friends_read on public.friendships;
create policy friends_read on public.friendships for select using (auth.uid() in (requester, addressee));
drop policy if exists friends_request on public.friendships;
create policy friends_request on public.friendships for insert with check (requester = auth.uid() and not accepted);
drop policy if exists friends_accept on public.friendships;
create policy friends_accept on public.friendships for update using (addressee = auth.uid()) with check (addressee = auth.uid());
drop policy if exists friends_remove on public.friendships;
create policy friends_remove on public.friendships for delete using (auth.uid() in (requester, addressee));

drop policy if exists theatres_read on public.theatres;
create policy theatres_read on public.theatres for select to authenticated using (true);
drop policy if exists theatres_add on public.theatres;
create policy theatres_add on public.theatres for insert to authenticated with check (created_by = auth.uid());
drop policy if exists theatres_edit on public.theatres;
create policy theatres_edit on public.theatres for update to authenticated using (true) with check (true);

drop policy if exists shows_read on public.shows;
create policy shows_read on public.shows for select using (created_by = auth.uid() or public.can_see_show(id));
drop policy if exists shows_add on public.shows;
create policy shows_add on public.shows for insert to authenticated with check (created_by = auth.uid());
drop policy if exists shows_edit on public.shows;
create policy shows_edit on public.shows for update using (public.is_participant(id));
drop policy if exists shows_delete on public.shows;
create policy shows_delete on public.shows for delete using (created_by = auth.uid());

-- записи: свої; записи співучасників тієї ж вистави; записи з відкритих щоденників
drop policy if exists entries_read on public.entries;
create policy entries_read on public.entries for select using (
  user_id = auth.uid()
  or public.is_participant(show_id)
  or (invite_state in ('owner', 'accepted') and public.can_view_diary(user_id)));
-- додати себе або запросити компаньйона (лише на виставу, де ти сам учасник)
drop policy if exists entries_add on public.entries;
create policy entries_add on public.entries for insert with check (
  (user_id = auth.uid() and invite_state = 'owner')
  or (invite_state = 'pending' and invited_by = auth.uid() and public.is_participant(show_id)));
drop policy if exists entries_edit_own on public.entries;
create policy entries_edit_own on public.entries for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists entries_delete on public.entries;
create policy entries_delete on public.entries for delete using (user_id = auth.uid() or (invited_by = auth.uid() and invite_state = 'pending'));

drop policy if exists photos_read on public.photos;
create policy photos_read on public.photos for select using (public.can_see_show(show_id));
drop policy if exists photos_add on public.photos;
create policy photos_add on public.photos for insert with check (user_id = auth.uid() and public.is_participant(show_id));
drop policy if exists photos_delete on public.photos;
create policy photos_delete on public.photos for delete using (user_id = auth.uid());

-- ── Сховище: кожен пише у свою папку {user_id}/… ──────────────
insert into storage.buckets (id, name, public) values ('diary', 'diary', false) on conflict (id) do nothing;
drop policy if exists diary_read on storage.objects;
create policy diary_read on storage.objects for select to authenticated using (bucket_id = 'diary');
drop policy if exists diary_write on storage.objects;
create policy diary_write on storage.objects for insert to authenticated with check (bucket_id = 'diary' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists diary_delete on storage.objects;
create policy diary_delete on storage.objects for delete to authenticated using (bucket_id = 'diary' and (storage.foldername(name))[1] = auth.uid()::text);

-- ── Видалення акаунта (GDPR) ─────────────────────────────────
-- Видаляє користувача з auth.users; профіль, записи, фото, друзі видаляються каскадом.
-- Вистави, де більше нікого немає, теж видаляються. Файли у сховищі застосунок прибирає перед викликом.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not authenticated'; end if;
  delete from public.shows s where s.created_by = me and not exists (
    select 1 from public.entries e where e.show_id = s.id and e.user_id <> me and e.invite_state in ('owner', 'accepted'));
  delete from auth.users where id = me;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ── Стартовий довідник театрів (Київ) ─────────────────────────
insert into public.theatres (name, city, address, website, lat, lng, created_by)
select v.*, null::uuid from (values
  ('Театр ім. Івана Франка', 'Київ', 'пл. Івана Франка, 3', 'https://ft.org.ua', 50.4452, 30.5287),
  ('Театр ім. Лесі Українки', 'Київ', 'вул. Богдана Хмельницького, 5', null, 50.4461, 30.5178),
  ('Молодий театр', 'Київ', 'вул. Прорізна, 17', null, 50.4479, 30.5133),
  ('Театр на лівому березі Дніпра', 'Київ', 'Броварський просп., 25', 'https://tobl.kiev.ua', 50.4536, 30.5968),
  ('Театр «Золоті ворота»', 'Київ', null, null, null, null),
  ('Театр на Подолі', 'Київ', 'Андріївський узвіз, 20А', 'https://theatreonpodol.com', 50.4601, 30.5165),
  ('Національна опера України', 'Київ', 'вул. Володимирська, 50', 'https://opera.com.ua', 50.4465, 30.5126),
  ('Київський театр оперети', 'Київ', 'вул. Велика Васильківська, 53/3', null, 50.4316, 30.5167),
  ('Дикий театр', 'Київ', 'різні майданчики', null, null, null),
  ('PostPlay', 'Київ', null, null, null, null)
) as v(name, city, address, website, lat, lng)
where not exists (select 1 from public.theatres);
