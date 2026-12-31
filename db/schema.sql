-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- Stores one row per player. Win percentage is calculated, never typed in by hand.

create table if not exists public.profiles (
  id             uuid primary key references auth.users on delete cascade,
  email          text,
  name           text not null default 'Champ',
  wins           int  not null default 0,
  total_games    int  not null default 0,
  current_streak int  not null default 0,   -- continuous wins right now
  best_streak    int  not null default 0,
  win_pct        numeric generated always as
                   (case when total_games > 0 then round(100.0 * wins / total_games, 1) else 0 end) stored,
  created_at     timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A player can read only their own row (so emails stay private).
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);

-- A player may change only their own display name, nothing else.
drop policy if exists "rename own profile" on public.profiles;
create policy "rename own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
revoke update on public.profiles from authenticated, anon;
grant update (name) on public.profiles to authenticated;

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email,
          coalesce(nullif(split_part(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ' ', 1), ''),
                   split_part(new.email, '@', 1), 'Champ'));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Called by the game after every finished game: updates wins, games and streaks.
create or replace function public.record_game(did_win boolean) returns public.profiles
language plpgsql security definer set search_path = '' as $$
declare p public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.profiles set
    total_games    = total_games + 1,
    wins           = wins + (case when did_win then 1 else 0 end),
    current_streak = case when did_win then current_streak + 1 else 0 end,
    best_streak    = greatest(best_streak, case when did_win then current_streak + 1 else 0 end)
  where id = auth.uid() returning * into p;
  return p;
end $$;
revoke all on function public.record_game(boolean) from public, anon;
grant execute on function public.record_game(boolean) to authenticated;

-- Public leaderboard: names and numbers only, never emails.
create or replace function public.leaderboard(min_games int default 1, max_rows int default 10)
returns table (name text, wins int, total_games int, win_pct numeric, current_streak int, best_streak int)
language sql stable security definer set search_path = '' as $$
  select name, wins, total_games, win_pct, current_streak, best_streak
  from public.profiles where total_games >= min_games
  order by win_pct desc, wins desc limit max_rows;
$$;
grant execute on function public.leaderboard(int, int) to anon, authenticated;
