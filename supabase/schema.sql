-- =============================================================
-- Yuva — Supabase schema
-- Supabase ダッシュボード > SQL Editor に貼り付けて実行してください
-- =============================================================

create extension if not exists "pgcrypto";

-- -------------------------------------------------------------
-- events : カレンダーに載る予定すべて（ライブ / リリース / その他）
--          type = 'live' のものが自動でライブ情報ページに載ります
-- -------------------------------------------------------------
create table if not exists public.events (
  id           uuid primary key default gen_random_uuid(),
  event_date   date        not null,
  type         text        not null default 'live'
               check (type in ('live', 'release', 'other')),
  title        text        not null,

  -- 会場まわり
  venue        text,
  venue_url    text,
  address      text,

  -- 時間
  open_time    text,          -- 例: '18:00'
  start_time   text,          -- 例: '18:30'

  -- チケット
  ticket_url   text,
  ticket_price text,          -- 例: 'ADV ¥2,500 / DOOR ¥3,000 (+1D)'
  ticket_note  text,

  -- ライブ情報ページ用
  lineup       text,          -- 共演者。改行区切り
  description  text,          -- 詳細本文
  flyer_url    text,          -- フライヤー画像URL

  published    boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists events_date_idx on public.events (event_date);
create index if not exists events_type_idx on public.events (type);

-- -------------------------------------------------------------
-- tracks : 楽曲（カセットプレイヤー / MUSIC セクション）
-- -------------------------------------------------------------
create table if not exists public.tracks (
  id           uuid primary key default gen_random_uuid(),
  track_no     integer     not null default 1,
  title        text        not null,
  duration     text,          -- 例: '3:08'
  release_name text,          -- 例: '1st EP「NOISE FROM THE BASEMENT」'
  release_date date,
  audio_url    text,          -- 試聴音源（任意）
  streaming_url text,
  published    boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists tracks_no_idx on public.tracks (track_no);

-- -------------------------------------------------------------
-- photos : PHOTO WALL に貼る写真
--   x, y   … 壁の中の位置（％）。管理者がドラッグすると更新されます
--   rot    … 傾き（度）
--   caption… 写真の下に出る文字。空でOK
-- -------------------------------------------------------------
create table if not exists public.photos (
  id         uuid primary key default gen_random_uuid(),
  image_url  text        not null,
  caption    text,
  x          real        not null default 10,
  y          real        not null default 10,
  rot        real        not null default 0,
  published  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists photos_created_idx on public.photos (created_at desc);

-- -------------------------------------------------------------
-- updated_at 自動更新
-- -------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists events_touch on public.events;
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

drop trigger if exists tracks_touch on public.tracks;
create trigger tracks_touch before update on public.tracks
  for each row execute function public.touch_updated_at();

drop trigger if exists photos_touch on public.photos;
create trigger photos_touch before update on public.photos
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------
-- RLS
--   閲覧 : 誰でも（published = true のみ）
--   書込 : service_role キーを持つサーバー側だけ（RLSをバイパス）
-- -------------------------------------------------------------
alter table public.events enable row level security;
alter table public.tracks enable row level security;
alter table public.photos enable row level security;

drop policy if exists "events are viewable by everyone" on public.events;
create policy "events are viewable by everyone"
  on public.events for select
  using (published = true);

drop policy if exists "tracks are viewable by everyone" on public.tracks;
create policy "tracks are viewable by everyone"
  on public.tracks for select
  using (published = true);

drop policy if exists "photos are viewable by everyone" on public.photos;
create policy "photos are viewable by everyone"
  on public.photos for select
  using (published = true);

-- -------------------------------------------------------------
-- フライヤー画像用ストレージ（任意）
-- Storage > New bucket で 'flyers' を public で作っても同じです
-- -------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('flyers', 'flyers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

drop policy if exists "flyers are publicly readable" on storage.objects;
create policy "flyers are publicly readable"
  on storage.objects for select
  using (bucket_id = 'flyers');

drop policy if exists "photos bucket is publicly readable" on storage.objects;
create policy "photos bucket is publicly readable"
  on storage.objects for select
  using (bucket_id = 'photos');
