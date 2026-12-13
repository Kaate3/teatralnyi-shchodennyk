-- Спільна афіша: вистави, які додали всі користувачі, щоб не вписувати їх вручну.
-- Віддаються лише дані про саму виставу (назва, театр, дати, склад, опис), без людей.
-- Вистави з щоденників, закритих налаштуванням «Тільки я», сюди не потрапляють.
create or replace function public.catalog(q text default '', lim int default 40)
returns table (
  title text, theatre_id uuid, stage text, city text, url text, poster_url text,
  director text, playwright text, actors text[], genres text[], duration text, description text,
  dates timestamptz[], next_at timestamptz, people int
)
language sql stable security definer set search_path = public as $$
  with vis as (
    select s.* from public.shows s
    join public.profiles p on p.id = s.created_by
    where auth.uid() is not null
      and p.privacy <> 'private'
      and (coalesce(q, '') = '' or s.title ilike '%' || q || '%' or s.playwright ilike '%' || q || '%')
  ), grp as (
    select lower(trim(v.title)) as k, v.theatre_id,
      array_agg(v.id) as ids,
      (array_agg(v.id order by v.updated_at desc))[1] as last_id,
      array_agg(distinct v.starts_at order by v.starts_at) filter (where v.starts_at > now()) as dates,
      min(v.starts_at) filter (where v.starts_at > now()) as next_at
    from vis v
    group by 1, 2
  )
  select s.title, g.theatre_id, s.stage, s.city, s.url, s.poster_url,
    s.director, s.playwright, s.actors, s.genres, s.duration, s.description,
    coalesce(g.dates, '{}'), g.next_at,
    (select count(distinct e.user_id) from public.entries e
      where e.show_id = any(g.ids) and e.invite_state in ('owner', 'accepted'))::int
  from grp g
  join public.shows s on s.id = g.last_id
  order by (g.next_at is null), g.next_at, 15 desc, s.title
  limit greatest(1, least(coalesce(lim, 40), 100));
$$;

revoke all on function public.catalog(text, int) from public, anon;
grant execute on function public.catalog(text, int) to authenticated;
