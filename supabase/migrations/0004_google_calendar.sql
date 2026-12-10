-- Google Календар: вистави зі статусом «Заплановано» самі зʼявляються в окремому
-- календарі «Театральний щоденник» у Google Календарі користувача.
-- Ключ доступу до календаря (refresh token) лежить тут і читається лише Edge Function
-- google-calendar (через service role). Сайт і інші користувачі його не бачать.
-- Файл можна запускати повторно.

create table if not exists public.google_calendar (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  refresh_token text,
  calendar_id   text,             -- id календаря «Театральний щоденник»
  state         text unique,      -- одноразовий код на час підключення
  return_to     text,             -- куди повернути після підключення
  connected_at  timestamptz,
  updated_at    timestamptz not null default now()
);

alter table public.google_calendar enable row level security;
-- жодних правил доступу: таблиця закрита для anon і authenticated, працює лише service role
revoke all on public.google_calendar from anon, authenticated;
-- нові проєкти Supabase не дають прав на таблиці автоматично — даємо їх лише service role
grant select, insert, update, delete on public.google_calendar to service_role;
