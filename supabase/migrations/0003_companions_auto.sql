-- Компаньйони на виставі, яка вже була: вистава одразу зʼявляється в їхньому щоденнику,
-- без підтвердження. На майбутню виставу, як і раніше, приходить запрошення.
-- Назва, театр, дата, постер, режисер, актори й фото спільні для всіх учасників вистави,
-- тож компаньйон одразу бачить усе це. Оцінка, рецензія й місце в кожного свої.
-- Компаньйон може прибрати виставу зі свого щоденника. Файл можна запускати повторно.

-- чи вистава вже відбулася (дата в минулому)
create or replace function public.show_is_past(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select starts_at < now() from public.shows where id = s), false)
$$;
grant execute on function public.show_is_past(uuid) to authenticated;

-- 1) Компаньйон на виставі, що вже була, додається одразу
create or replace function public.auto_accept_past_invite() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.invite_state = 'pending' and new.invited_by is not null
     and (new.status = 'seen' or public.show_is_past(new.show_id)) then
    new.invite_state := 'accepted';
    new.status := 'seen';
  end if;
  return new;
end $$;
drop trigger if exists entries_auto_accept on public.entries;
create trigger entries_auto_accept before insert on public.entries
  for each row execute function public.auto_accept_past_invite();

-- 2) Правило доступу: додавати компаньйонів можна лише на виставу, де ви самі учасник
drop policy if exists entries_add on public.entries;
create policy entries_add on public.entries for insert with check (
  (user_id = auth.uid() and invite_state = 'owner')
  or (invited_by = auth.uid() and public.is_participant(show_id) and (
        invite_state = 'pending'
        or (invite_state = 'accepted' and status = 'seen'))));

-- 3) Компаньйона, доданого помилково, можна прибрати, поки він нічого не написав
drop policy if exists entries_delete on public.entries;
create policy entries_delete on public.entries for delete using (
  user_id = auth.uid()
  or (invited_by = auth.uid() and invite_state = 'pending')
  or (invited_by = auth.uid() and invite_state = 'accepted'
      and rating is null and coalesce(review, '') = '' and coalesce(quote, '') = ''));

-- 4) Запрошення на вистави, що вже минули, приймаються одразу
update public.entries set invite_state = 'accepted', status = 'seen'
where invite_state = 'pending' and invited_by is not null
  and (status = 'seen' or public.show_is_past(show_id));
