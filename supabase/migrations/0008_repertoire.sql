-- Репертуар театрів: його щотижня збирає Edge Function sync-repertoire (Claude читає афіші),
-- а користувачі просто обирають виставу зі списку — склад, режисер і тривалість уже заповнені.

alter table public.theatres add column if not exists afisha_url text;
alter table public.theatres add column if not exists repertoire_synced_at timestamptz;

create table if not exists public.repertoire (
  id          uuid primary key default gen_random_uuid(),
  theatre_id  uuid not null references public.theatres(id) on delete cascade,
  title       text not null,
  url         text, poster_url text, stage text, city text,
  director    text, playwright text,
  actors      text[] not null default '{}',
  genres      text[] not null default '{}',
  duration    text, description text,
  dates       timestamptz[] not null default '{}',
  updated_at  timestamptz not null default now(),
  unique (theatre_id, title)
);
create index if not exists repertoire_title_idx on public.repertoire using gin (to_tsvector('simple', title));
alter table public.repertoire enable row level security;
drop policy if exists "repertoire readable" on public.repertoire;
create policy "repertoire readable" on public.repertoire for select to authenticated using (true);
-- писати може лише функція з service role (RLS її не обмежує)
grant select on public.repertoire to authenticated;

-- Якщо afisha_url порожнє, функція відкриває сайт театру і сама шукає посилання «Афіша» чи «Репертуар».
-- Точну адресу сторінки афіші можна вписати в «Довіднику театрів».

-- Театри Львова, Одеси й Харкова
insert into public.theatres (name, city, address, website, lat, lng, created_by)
select v.name, v.city, v.address, v.website, v.lat, v.lng, null::uuid from (values
  ('Львівська національна опера', 'Львів', 'просп. Свободи, 28', 'https://opera.lviv.ua', 49.8440::float8, 24.0263::float8),
  ('Театр ім. Марії Заньковецької', 'Львів', 'вул. Лесі Українки, 1', 'https://zankovetska.com.ua', null, null),
  ('Театр ім. Леся Курбаса', 'Львів', 'вул. Леся Курбаса, 3', 'https://kurbas.lviv.ua', null, null),
  ('Одеська національна опера', 'Одеса', 'пров. Чайковського, 1', 'https://opera.odessa.ua', 46.4856, 30.7412),
  ('Харківська національна опера', 'Харків', 'вул. Сумська, 25', 'https://hatob.com.ua', null, null),
  ('Театр «Березіль» ім. Шевченка', 'Харків', 'вул. Сумська, 9', null, null, null)
) as v(name, city, address, website, lat, lng)
where not exists (select 1 from public.theatres t where t.name = v.name);

-- ── Щотижневе оновлення (виконати один раз, підставивши свої значення) ──────────
-- 1) Database → Extensions: увімкніть pg_cron і pg_net.
-- 2) Замініть <PROJECT_REF> і <CRON_SECRET> (той самий рядок, що й секрет функції) і виконайте:
--
-- select cron.schedule('sync-repertoire', '7 * * * *', $$
--   select net.http_post(
--     url := 'https://<PROJECT_REF>.supabase.co/functions/v1/sync-repertoire',
--     headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<CRON_SECRET>'),
--     body := '{"limit": 3}'::jsonb,
--     timeout_milliseconds := 300000);
-- $$);
--
-- Щогодини функція оновлює 3 театри, які найдовше не оновлювались, тож кожен театр — раз на тиждень.
