-- ============================================================
-- Cookbook — whole-book share link
-- Paste this into the Supabase SQL editor and run it.
--
-- One row per owner. The share id is the only public access grant:
-- anon clients never read cookbook_shares directly. They call the
-- security-definer functions below, which return rows only when the
-- id matches.
-- ============================================================

create table cookbook_shares (
  owner_id   uuid primary key references profiles(id) on delete cascade,
  share_id   text not null unique,
  created_at timestamptz not null default now()
);

alter table cookbook_shares enable row level security;

-- Only the owner can read / insert / update / delete their own row.
-- WITH CHECK defaults to USING, so inserts must also set owner_id = auth.uid().
create policy cookbook_shares_owner_full on cookbook_shares
  for all using (auth.uid() = owner_id);

-- ─── Public read path ────────────────────────────────────────

create or replace function get_cookbook_share_meta(_share_id text)
returns table (owner_display_name text)
language sql
security definer
set search_path = public
as $$
  select p.display_name
  from cookbook_shares cs
  join profiles p on p.id = cs.owner_id
  where cs.share_id = _share_id;
$$;

create or replace function get_cookbook_recipes(_share_id text)
returns setof recipes
language sql
security definer
set search_path = public
as $$
  select r.*
  from recipes r
  join cookbook_shares cs on cs.owner_id = r.owner_id
  where cs.share_id = _share_id
  order by r.created_at desc;
$$;

create or replace function get_cookbook_recipe(_share_id text, _slug text)
returns recipes
language sql
security definer
set search_path = public
as $$
  select r.*
  from recipes r
  join cookbook_shares cs on cs.owner_id = r.owner_id
  where cs.share_id = _share_id and r.slug = _slug
  limit 1;
$$;

grant execute on function get_cookbook_share_meta(text) to anon, authenticated;
grant execute on function get_cookbook_recipes(text) to anon, authenticated;
grant execute on function get_cookbook_recipe(text, text) to anon, authenticated;
