-- ============================================================
-- Cookbook — remove accounts the invite gate rejects
-- Paste this into the Supabase SQL editor and run it.
--
-- Google and magic-link sign-in both create an auth user before the
-- app can tell whether that email was invited. This function deletes
-- that user (and the profile row, via cascade) only when they are
-- neither the owner nor on the invite list.
-- ============================================================

create or replace function delete_rejected_signup()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
  user_email text;
  is_owner boolean;
  is_invited boolean;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  select email into user_email from auth.users where id = uid;

  select exists (
    select 1 from public.profiles where id = uid and role = 'owner'
  ) into is_owner;

  if is_owner then
    raise exception 'Refusing to delete the owner';
  end if;

  select exists (
    select 1 from public.invites where lower(email) = lower(user_email)
  ) into is_invited;

  if is_invited then
    raise exception 'Refusing to delete an invited account';
  end if;

  delete from auth.users where id = uid;
end;
$$;

revoke all on function delete_rejected_signup() from public;
grant execute on function delete_rejected_signup() to authenticated;
