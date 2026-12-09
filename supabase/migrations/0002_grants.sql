-- Права доступу для користувачів, що увійшли.
-- Нові проєкти Supabase не відкривають таблиці зі схеми public автоматично,
-- тому без цього файлу застосунок бачить «permission denied for table …».
-- Що саме кожен може бачити й змінювати, однаково вирішують правила RLS з 0001_init.sql.
-- Файл можна запускати повторно.

grant usage on schema public to authenticated;

grant select, insert, update, delete on
  public.profiles, public.friendships, public.theatres,
  public.shows, public.entries, public.photos
to authenticated;

grant usage, select on all sequences in schema public to authenticated;

grant execute on function
  public.are_friends(uuid, uuid),
  public.can_view_diary(uuid),
  public.is_participant(uuid),
  public.can_see_show(uuid),
  public.delete_my_account()
to authenticated;
