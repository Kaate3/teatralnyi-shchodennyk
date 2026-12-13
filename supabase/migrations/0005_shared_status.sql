-- Спільна вистава:
-- 1) назву, театр, дату, постер і склад змінює лише той, хто створив виставу;
--    кожен учасник і далі змінює лише свої оцінку, рецензію, місце, ціну й фото;
-- 2) коли хтось із учасників позначає виставу «Переглянуто», вона стає переглянутою
--    й у всіх його компаньйонів (запрошення на неї приймаються одразу, як і для минулих вистав);
-- 3) хто прийняв запрошення на виставу, яку інші вже переглянули, теж отримує «Переглянуто».
-- Файл можна запускати повторно.

-- 1) редагувати виставу — лише автор
drop policy if exists shows_edit on public.shows;
create policy shows_edit on public.shows for update
  using (created_by = auth.uid()) with check (created_by = auth.uid());

-- 2–3) спільний статус «Переглянуто»
create or replace function public.share_seen_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return null; end if;

  if new.status = 'seen' and old.status is distinct from 'seen' and new.invite_state in ('owner', 'accepted') then
    update public.entries set status = 'seen'
      where show_id = new.show_id and id <> new.id and invite_state in ('owner', 'accepted') and status = 'planned';
    update public.entries set status = 'seen', invite_state = 'accepted'
      where show_id = new.show_id and id <> new.id and invite_state = 'pending';
  end if;

  if new.invite_state = 'accepted' and old.invite_state = 'pending' and new.status <> 'seen'
     and exists (select 1 from public.entries o where o.show_id = new.show_id and o.id <> new.id
                 and o.status = 'seen' and o.invite_state in ('owner', 'accepted')) then
    update public.entries set status = 'seen' where id = new.id;
  end if;
  return null;
end $$;

drop trigger if exists entries_share_seen on public.entries;
create trigger entries_share_seen after update of status, invite_state on public.entries
  for each row execute function public.share_seen_status();

-- вистави, які хтось уже позначив переглянутими, стають переглянутими для всіх їхніх учасників
update public.entries e set status = 'seen'
where e.status = 'planned' and e.invite_state in ('owner', 'accepted')
  and exists (select 1 from public.entries o where o.show_id = e.show_id and o.id <> e.id
              and o.status = 'seen' and o.invite_state in ('owner', 'accepted'));
