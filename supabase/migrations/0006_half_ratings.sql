-- Оцінки з кроком 0,5: від 0,5 до 10 (наприклад, 8,5)
-- Правило видалення компаньйона згадує rating, тому його треба тимчасово прибрати.
drop policy if exists entries_delete on public.entries;
alter table public.entries drop constraint if exists entries_rating_check;
alter table public.entries alter column rating type numeric(3,1) using rating::numeric;
alter table public.entries add constraint entries_rating_check
  check (rating between 0.5 and 10 and rating * 2 = round(rating * 2));
create policy entries_delete on public.entries for delete using (
  user_id = auth.uid()
  or (invited_by = auth.uid() and invite_state = 'pending')
  or (invited_by = auth.uid() and invite_state = 'accepted'
      and rating is null and coalesce(review, '') = '' and coalesce(quote, '') = ''));
