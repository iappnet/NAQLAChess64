begin;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Player' check (char_length(btrim(display_name)) between 1 and 60 and display_name !~ '[[:cntrl:]]' and display_name !~ U&'[\202A-\202E\2066-\2069]' and display_name = btrim(display_name)),
  locale text not null default 'ar' check (locale in ('ar','en')),
  theme text not null default 'system' check (theme in ('system','light','dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant update(display_name, locale, theme) on public.profiles to authenticated;
create policy own_profile_read on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy own_profile_update on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create function public.naqlachess64_create_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id) values(new.id) on conflict(id) do nothing;
  return new;
end; $$;
revoke all on function public.naqlachess64_create_profile() from public, anon, authenticated;
create trigger naqlachess64_auth_profile after insert on auth.users for each row execute function public.naqlachess64_create_profile();
insert into public.profiles(id) select id from auth.users on conflict(id) do nothing;
create function public.naqlachess64_profile_updated() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
revoke all on function public.naqlachess64_profile_updated() from public, anon, authenticated;
create trigger naqlachess64_profile_timestamp before update on public.profiles for each row execute function public.naqlachess64_profile_updated();
commit;
