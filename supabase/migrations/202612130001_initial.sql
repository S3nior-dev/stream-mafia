create extension if not exists pgcrypto;
create type public.app_role as enum ('user','admin');
create type public.content_kind as enum ('movie','tv');
create type public.publication_status as enum ('draft','published');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique,
 avatar_url text,
 role public.app_role not null default 'user',
 account_status text not null default 'active' check (account_status in ('active','suspended')),
 created_at timestamptz not null default now()
);
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,username) values(new.id,nullif(new.raw_user_meta_data->>'username','')) on conflict(id) do nothing; return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin' and account_status='active') $$;

create table public.content (
 id uuid primary key default gen_random_uuid(), tmdb_id bigint not null, content_type public.content_kind not null,
 title text not null, original_title text, overview text, poster_path text, backdrop_path text,
 release_date date, rating numeric(3,1), genres jsonb not null default '[]', original_language text,
 runtime integer, category text, is_anime boolean not null default false,
 status public.publication_status not null default 'draft', is_featured boolean not null default false,
 metadata jsonb not null default '{}', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(tmdb_id,content_type)
);
create index content_browse_idx on public.content(content_type,status,created_at desc);
create index content_tmdb_idx on public.content(tmdb_id,content_type);
create table public.seasons(id uuid primary key default gen_random_uuid(),content_id uuid not null references public.content(id) on delete cascade,tmdb_season_id bigint,season_number integer not null,name text not null,overview text,poster_path text,unique(content_id,season_number));
create table public.episodes(id uuid primary key default gen_random_uuid(),season_id uuid not null references public.seasons(id) on delete cascade,tmdb_episode_id bigint,episode_number integer not null,name text not null,overview text,still_path text,air_date date,unique(season_id,episode_number));
create table public.video_servers(
 id uuid primary key default gen_random_uuid(), content_id uuid references public.content(id) on delete cascade,
 episode_id uuid references public.episodes(id) on delete cascade,
 server_name text not null, embed_url text not null check(embed_url ~ '^https://'), is_default boolean not null default false,
 is_enabled boolean not null default true, display_order integer not null default 0,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check (num_nonnulls(content_id,episode_id)=1)
);
create index video_content_idx on public.video_servers(content_id,is_enabled,display_order);
create index video_episode_idx on public.video_servers(episode_id,is_enabled,display_order);
create unique index video_one_default_movie on public.video_servers(content_id) where content_id is not null and is_default;
create unique index video_one_default_episode on public.video_servers(episode_id) where episode_id is not null and is_default;
create function public.validate_video_server_target() returns trigger language plpgsql set search_path=public as $$
declare kind public.content_kind;
begin
 if new.content_id is not null then select content_type into kind from public.content where id=new.content_id;
 else select c.content_type into kind from public.episodes e join public.seasons s on s.id=e.season_id join public.content c on c.id=s.content_id where e.id=new.episode_id;
 end if;
 if kind is null then raise exception 'video target does not exist'; end if;
 if new.content_id is not null and kind <> 'movie' then raise exception 'content-level video sources require a movie'; end if;
 if new.episode_id is not null and kind <> 'tv' then raise exception 'episode video sources require a TV title'; end if;
 return new;
end $$;
create trigger video_server_target_guard before insert or update on public.video_servers for each row execute procedure public.validate_video_server_target();
create table public.watchlist(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,content_id uuid not null references public.content(id) on delete cascade,created_at timestamptz not null default now(),unique(user_id,content_id));
create table public.watch_history(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,content_id uuid not null references public.content(id) on delete cascade,episode_id uuid references public.episodes(id) on delete cascade,playback_position integer,duration integer,last_watched_at timestamptz not null default now());
create unique index watch_history_movie_unique on public.watch_history(user_id,content_id) where episode_id is null;
create unique index watch_history_episode_unique on public.watch_history(user_id,content_id,episode_id) where episode_id is not null;
create table public.homepage_sections(id uuid primary key default gen_random_uuid(),title text not null,section_type text not null,category text,display_order integer not null default 0,is_enabled boolean not null default true,unique(section_type,category));
create table public.categories(id uuid primary key default gen_random_uuid(),name text unique not null,slug text unique not null,display_order integer not null default 0,is_enabled boolean not null default true,is_custom boolean not null default false);
create table public.content_categories(content_id uuid not null references public.content(id) on delete cascade,category_id uuid not null references public.categories(id) on delete cascade,primary key(content_id,category_id));
create table public.homepage_featured(id uuid primary key default gen_random_uuid(),content_id uuid not null references public.content(id) on delete cascade,display_order integer not null default 0,unique(content_id));
create table public.website_settings(id uuid primary key default gen_random_uuid(),setting_key text unique not null,setting_value jsonb not null default '{}',updated_at timestamptz not null default now());
create table public.trusted_video_domains(id uuid primary key default gen_random_uuid(),domain text unique not null check(domain=lower(domain)),is_enabled boolean not null default true);

alter table public.profiles enable row level security; alter table public.content enable row level security; alter table public.seasons enable row level security; alter table public.episodes enable row level security; alter table public.video_servers enable row level security; alter table public.watchlist enable row level security; alter table public.watch_history enable row level security; alter table public.homepage_sections enable row level security; alter table public.categories enable row level security; alter table public.content_categories enable row level security; alter table public.homepage_featured enable row level security; alter table public.website_settings enable row level security; alter table public.trusted_video_domains enable row level security;
create policy "Profiles readable by owner or admin" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "Profiles updated by owner" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid() and role='user' and account_status='active');
create policy "Admin manages profiles" on public.profiles for all using(public.is_admin()) with check(public.is_admin());
create policy "Published content visible" on public.content for select using(status='published' or public.is_admin());
create policy "Admins manage content" on public.content for all using(public.is_admin()) with check(public.is_admin());
create policy "Published seasons visible" on public.seasons for select using(exists(select 1 from public.content c where c.id=content_id and c.status='published') or public.is_admin());
create policy "Admins manage seasons" on public.seasons for all using(public.is_admin()) with check(public.is_admin());
create policy "Published episodes visible" on public.episodes for select using(exists(select 1 from public.seasons s join public.content c on c.id=s.content_id where s.id=season_id and c.status='published') or public.is_admin());
create policy "Admins manage episodes" on public.episodes for all using(public.is_admin()) with check(public.is_admin());
create policy "Enabled sources for published content" on public.video_servers for select using(is_enabled and ((content_id is not null and exists(select 1 from public.content c where c.id=content_id and c.status='published')) or (episode_id is not null and exists(select 1 from public.episodes e join public.seasons s on s.id=e.season_id join public.content c on c.id=s.content_id where e.id=episode_id and c.status='published'))) or public.is_admin());
create policy "Admins manage video sources" on public.video_servers for all using(public.is_admin()) with check(public.is_admin());
create policy "Own watchlist" on public.watchlist for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Own watch history" on public.watch_history for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "Enabled sections visible" on public.homepage_sections for select using(is_enabled or public.is_admin()); create policy "Admins manage sections" on public.homepage_sections for all using(public.is_admin()) with check(public.is_admin());
create policy "Enabled categories visible" on public.categories for select using(is_enabled or public.is_admin()); create policy "Admins manage categories" on public.categories for all using(public.is_admin()) with check(public.is_admin());
create policy "Published content categories visible" on public.content_categories for select using(exists(select 1 from public.content c where c.id=content_id and c.status='published') or public.is_admin()); create policy "Admins manage content categories" on public.content_categories for all using(public.is_admin()) with check(public.is_admin());
create policy "Published featured visible" on public.homepage_featured for select using(exists(select 1 from public.content c where c.id=content_id and c.status='published') or public.is_admin()); create policy "Admins manage featured" on public.homepage_featured for all using(public.is_admin()) with check(public.is_admin());
create policy "Settings public readable" on public.website_settings for select using(setting_key in ('website_name','accent_color','footer') or public.is_admin()); create policy "Admins manage settings" on public.website_settings for all using(public.is_admin()) with check(public.is_admin());
create policy "Enabled provider domains readable" on public.trusted_video_domains for select using(is_enabled or public.is_admin()); create policy "Admins manage provider domains" on public.trusted_video_domains for all using(public.is_admin()) with check(public.is_admin());
